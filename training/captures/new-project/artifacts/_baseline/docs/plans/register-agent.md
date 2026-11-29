# Plan: Register an agent and see its live status

Covers slices 1 and 2 of [slice-map.md](slice-map.md): one agent registers, reports, and shows on the board as live, stale or offline, together with its own status string. Local only; nothing is deployed in this plan.

Sources: [decisions.md](../decisions.md), [slice-map.md](slice-map.md), [wiki invariants](../wiki/invariants.md), and the owner's answers given while this plan was written (marked "Owner" below). Choices marked "Proposed" are the planner's and can be overridden.

**Known gap, still true:** v1 would not have caught last month's hung-agent incident. A hung agent whose process keeps reporting shows as live. Nothing in this plan fixes that, and it must not be described as the fix.

## Goal

Our staff register an agent with an optional display name and get its token once. A sample agent reports with that token. Within 10 s the board shows the agent, its observed state (live / stale / offline), last seen and last state change, and, under a separate "Reported by the agent" label, its status string. When the agent goes silent the board turns it stale at 30 s and offline at 2 min, with no request needed to trigger the change.

## Scope

**In:** registration endpoint, report endpoint, in-memory store, state computation with a ticker, live dashboard over Server-Sent Events, sample agent script, tests.

**Out (later slices or later plans):**
- Enforcing run ID / sequence ordering (slice 3). Both fields are accepted and validated now, but not enforced.
- Registering from the board, several agents side by side as a tested feature, delete and token revocation (slice 4).
- Persistence. The store sits behind an interface so it can be swapped later.
- Deployment, hosting and network access. Hosting provider and layout: **Unknown**.
- User auth, alerts, status history, replacement tokens (out of v1).

## Decisions

| Decision | Choice | Source |
| --- | --- | --- |
| Who watches the board in v1 | Our own staff. "An ops engineer sees it" in the slice-map done-checks means our staff. This closes the slice-map open question about customer access | Owner |
| Language and runtime | TypeScript on Node 22 (≥ 22.18), run directly via Node's built-in type stripping. `tsc --noEmit` for type checks only; no build step | Owner (stack); Proposed (no build step) |
| HTTP | `node:http`, no web framework | Owner |
| Tests | `node:test` and `node:assert` | Owner |
| Storage | In-memory, behind a small `AgentStore` interface | Owner |
| Live dashboard | Server-Sent Events. **This replaces the "poll about every 5 s" in decisions.md and the wiki** | Owner |
| Display name | Optional at registration, 1–64 characters after trimming | Owner (optional name); Proposed (limits) |
| Deploy | None. Local only | Owner |
| Network split, locally | Two listeners in one process. **Public** (report only) on `0.0.0.0:8080`. **Internal** (dashboard, SSE, registration) on `127.0.0.1:8081`. Each listener serves only its own routes, so INV-3 holds by design from the first deploy | Proposed, from INV-3 |
| Token | 32 random bytes, base64url. Stored as a SHA-256 hash; agents are looked up by that hash. A fast hash is enough because the token is high-entropy, not a password | Proposed |
| State boundaries | `stale` when 30 000 ms or more have passed since last seen; `offline` at 120 000 ms or more | Proposed (glossary says inclusiveness is Unknown) |
| Never-reported agent | Shown as `offline` with last seen "never". Last state change is the registration time | Proposed (glossary says Unknown) |
| How state is computed | On read, from last seen and the clock, so it's always correct. A 1 s ticker also records transitions and pushes them over SSE, so silent agents still change on screen | Proposed (the wiki leaves this Unknown) |
| Time of a state change | The exact boundary (last seen + 30 s, or + 2 min), not the tick that noticed it | Proposed |
| "When it was sent" for the status | Optional `sentAt` field in the report, shown only under "Reported by the agent" and labeled as agent clock. Never used for state or last seen (INV-4) | Proposed. decisions.md asks for the board to show it, but it isn't in INV-11's field list |

## Design

### Files

```text
package.json            scripts: start, test, typecheck, sample-agent
tsconfig.json           noEmit, strict, allowImportingTsExtensions, erasableSyntaxOnly
src/main.ts             wires clock, store, board, ticker and both listeners
src/clock.ts            Clock interface { now(): number }; systemClock
src/store.ts            AgentStore interface; MemoryAgentStore (Map)
src/tokens.ts           newToken(), hashToken()
src/state.ts            pure: stateAt(lastSeen, now) and transitionTime(...)
src/board.ts            register, acceptReport, tick, snapshot, subscribe
src/http.ts             readJson(req, maxBytes), send helpers
src/public-server.ts    POST /v1/reports only
src/internal-server.ts  GET /, GET /events, POST /agents
src/dashboard.html      static page with a small inline script
scripts/sample-agent.ts
test/*.test.ts
```

Everything depends on `Clock` and `AgentStore` only through parameters, so tests pass in a fake clock and a fresh store.

### Agent record

```ts
type State = "live" | "stale" | "offline";
interface Agent {
  id: string;                 // randomUUID()
  name: string | null;
  tokenHash: string;          // never leaves the server
  createdAt: number;          // server ms
  lastSeen: number | null;    // server receive time of last accepted report
  state: State;               // last recorded state
  stateChangedAt: number;
  reported: { status: string; runId: string; seq: number; sentAt: string | null } | null;
}
interface AgentStore {
  insert(a: Agent): void;
  byId(id: string): Agent | undefined;
  byTokenHash(h: string): Agent | undefined;
  all(): Agent[];
  update(id: string, patch: Partial<Agent>): void;
}
```

### Report API: the contract customers code against (INV-11)

`POST /v1/reports` on the public listener.

- Header `Authorization: Bearer <token>`.
- Body (JSON, at most 4 KB): `{ "runId": string (1–64), "seq": integer ≥ 0, "status": string (0–200), "sentAt"?: ISO-8601 string }`.
- `204` accepted. `401` missing or unknown token (body ignored, nothing changes). `400` invalid body. `413` too large. `404` any other path.

On accept: `lastSeen = clock.now()`. If the state isn't live, it is set to live with `stateChangedAt = now`. `reported` is replaced, and subscribers are notified. In these slices `runId` and `seq` are stored but not used to drop reports; slice 3 adds that without changing the contract.

### Registration

`POST /agents` on the internal listener, body `{ "name"?: string }` → `201 { "agentId", "token" }`. The token appears in this response and nowhere else: not in the store, logs, snapshot or SSE. To register from the command line: `curl -s -X POST localhost:8081/agents -d '{"name":"demo"}'`.

### State and ticker

- `stateAt(lastSeen, now)`: `null` → offline; under 30 s → live; under 2 min → stale; otherwise offline.
- `snapshot()` always computes state with `stateAt` from the clock, so correctness never depends on the ticker.
- `tick()` (every 1 s in `main.ts`; called directly in tests) compares each agent's computed state with its recorded one. On a difference it records the new state with `stateChangedAt = transitionTime(...)` and notifies subscribers once per tick. If a tick is missed and the agent goes straight from live to offline, the offline boundary time is recorded.

### Dashboard and SSE

- `GET /` serves `dashboard.html`.
- `GET /events` is `text/event-stream`. On connect it sends `event: snapshot` with the full agent list. It sends another after every change (accepted report, recorded transition) and a `: ping` comment every 15 s. The browser's `EventSource` reconnects on its own.
- Snapshot payload: `{ serverNow, agents: [{ id, name, observed: { state, lastSeen, stateChangedAt }, reported: { status, sentAt } | null }] }`. It has no token hash. It sends the whole list every time, which is fine at this size.
- The page renders two clearly separated column groups. **Observed by the board:** state, last seen, last state change. **Reported by the agent:** status string, sent at (agent clock). That is INV-8. Ages ("12 s ago") are computed from `serverNow` plus time elapsed in the browser, so the viewer's clock doesn't matter.
- The status string and name are customer-controlled, so they are rendered with `textContent` only and never as HTML.

### Sample agent

`npm run sample-agent -- --url http://localhost:8080 --token <token> [--status ok]`. It generates a run ID at startup, sends a report every 10 s with `seq` counting up from 0, and prints each response code. Typing a line on stdin changes the status sent from the next report on.

## Steps

Each step lands with its tests passing.

**Part A: slice 1 (registered agent visible, last seen and status string)**

1. Project skeleton: `package.json`, `tsconfig.json`, a trivial `node:test` test, and `npm test` / `npm run typecheck` working on Node 22.
2. `clock.ts`, `tokens.ts`, `store.ts`. Tests: the token hash is stable; the store finds an agent by token hash; a stored record has no plaintext token.
3. `board.register` and `board.acceptReport`, with state limited to "live after a report". Tests: register returns the token once and the store holds only its hash (INV-2); a valid report sets last seen from the fake clock and ignores `sentAt` (INV-4); an unknown token changes nothing (INV-1); every contract field is validated (INV-11).
4. `public-server.ts` and `internal-server.ts`. Tests on ephemeral ports: the 204 / 401 / 400 / 413 cases; the public listener returns 404 for `/`, `/events` and `/agents`; the internal listener returns 404 for `/v1/reports`; the internal listener's bound address is `127.0.0.1` (INV-3, local form).
5. SSE and dashboard. Tests: `/events` sends a snapshot on connect and a new one after an accepted report; the snapshot never contains `tokenHash` or the token. Manual: the page shows both labeled groups.
6. Sample agent script and a short "Run it locally" section in `README.md`.

**Part B: slice 2 (live / stale / offline)**

7. `state.ts`, pure and fake-clock tested at 0, 29 999, 30 000, 119 999 and 120 000 ms, plus never reported (INV-5).
8. `board.tick` and transition recording. Tests: a silent agent becomes stale and then offline with no requests made; `stateChangedAt` equals the boundary time; a report while offline makes it live with `stateChangedAt` at receive time; a skipped tick from live jumps straight to offline; subscribers are notified once per change.
9. Wire the 1 s ticker in `main.ts`; the dashboard shows last state change. SSE test: a transition produces a snapshot event without any report.

## Done when

1. `npm test` and `npm run typecheck` pass.
2. Local run, with our staff in the ops-engineer role:
   - Register an agent with a name. The token is printed once and never appears again in the snapshot or the server logs.
   - Start the sample agent with that token. Within 10 s the board shows it `live` with its name and status string, under the correct labels.
   - Type `degraded` into the sample agent. Within 10 s the board shows `degraded` under "Reported by the agent", and the observed state stays `live`.
   - Send a report with a wrong token by curl. It gets `401`, and the board doesn't change.
   - Kill the sample agent. The board shows `stale` at about 30 s and `offline` at about 2 min, each with its state-change time, and no page reload is needed. Restart it: `live` again within 10 s.
3. The route tests from step 4 pass: report-only on the public listener, and dashboard and registration only on `127.0.0.1`.

**Deferred to the deploy plan**, because they need hosting, which is Unknown: the slice-map checks "from a host outside our network" and "the dashboard can't be reached from the public internet", plus checking that SSE isn't buffered by whatever proxy sits in front.

## Invariants this plan enforces

When the code lands, fill in the enforcement and proof columns in [invariants.md](../wiki/invariants.md):

| Rule | Where | Proof |
| --- | --- | --- |
| INV-1 wrong or missing token rejected | `public-server.ts`, `board.acceptReport` | Steps 3–4 tests |
| INV-2 token shown once, hash stored | `board.register`, `tokens.ts` | Steps 2–3, 5 tests |
| INV-3 network split | Two listeners in `main.ts` | Step 4 tests (local form only) |
| INV-4 server receive time | `board.acceptReport`, `state.ts` | Steps 3, 7 tests |
| INV-5 live / stale / offline without requests | `state.ts`, `board.tick` | Steps 7–8 tests |
| INV-8 observed vs reported separation | `dashboard.html`, snapshot shape | Step 5 manual check |
| INV-9 visible within about 10 s | SSE push on accept | Done-when 2 |
| INV-11 contract fields from day one | `public-server.ts` validation | Step 3 tests |

INV-6 and INV-7 (ordering, restarts) are slice 3. Restarting the sample agent works in this plan only because ordering isn't enforced yet; slice 3 must keep that case passing.

## Risks

- **In-memory store:** restarting the server loses every agent and token, so agents must register again. That's acceptable locally; persistence comes later behind `AgentStore`.
- **Untrusted text on an internal page:** the status string and name come from customer code. Mitigated by `textContent`-only rendering and length limits.
- **Type stripping limits:** no enums, namespaces or parameter properties. `erasableSyntaxOnly` in `tsconfig.json` catches them at type-check time.
- **SSE behind proxies:** proxy buffering can break SSE. This doesn't matter locally; it's a deploy-time check.

## Open questions

- **Proposed defaults to confirm (owner, any time before slice 4):** never-reported agents shown as `offline`; inclusive 30 s and 2 min boundaries; the optional `sentAt` field in the report contract. `sentAt` is the one to settle first, because the contract is costly to change once customers code against it.
- **Hosting and how our staff reach the internal listener:** Unknown. Settled in the deploy plan.

## Docs to update after this lands

- `docs/wiki/architecture.md` and `docs/decisions.md`: the dashboard uses SSE, not 5 s polling; the stack and in-memory store; the board is watched by our staff in v1.
- `docs/plans/slice-map.md`: close the "how do customer ops engineers reach the board" question (our staff watch it in v1).
- `docs/wiki/glossary.md`: never-reported state and boundary inclusiveness, once confirmed.
