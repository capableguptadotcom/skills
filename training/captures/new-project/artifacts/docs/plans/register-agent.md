# Plan: An ops engineer registers an agent and sees, within 10 s, whether it is live, stale or offline

Covers slices 1 and 2 of [slice-map.md](slice-map.md): the walking skeleton plus live / stale / offline. **Local only.** Deploying it, and proving the network split on real hosting, belongs to a later plan. Sources: [decisions.md](../decisions.md), [slice-map.md](slice-map.md), the [wiki](../wiki/README.md) and the owner's answers on this plan. Nothing is built yet (revision `b72febb`).

Still true: **v1 would not have caught last month's hung-agent incident** ([Known gap](../wiki/README.md#known-gap)). Don't describe this work as the fix for it.

## Decisions

| Decision | Choice | Source or reason |
| --- | --- | --- |
| Scope | Slice-map slices 1 and 2. "Live status" means the computed state: live, stale or offline | Owner, on this plan |
| Where it runs | Local only. No deploy in this plan. Hosting is still Unknown | Owner, on this plan |
| Who watches the board in v1 | Our own staff | Owner, on this plan. Answers the slice-map question about how customer engineers reach the board |
| Stack | TypeScript on Node 22. `node:http` with no web framework. `node:test` for tests | Owner, on this plan |
| Storage | In memory, behind a small store interface. Persistence comes later | Owner, on this plan |
| Live dashboard | Server-Sent Events push changes to the dashboard. This replaces the 5 s polling in decisions.md | Owner, on this plan |
| Size | Keep everything tiny | Owner, on this plan |
| Display name | Optional at registration. Agents without one are shown by their ID | Owner, on this plan |
| Report payload | Token, run ID, sequence number and status string, fixed from day one. Run ID and sequence number are accepted, but their ordering rules come in slice 3 | slice-map, slice 1; [INV-11](../wiki/invariants.md#inv-11) |
| Token handling | A missing or wrong token is rejected and doesn't change the board. The token is shown once and only its hash is stored | [INV-1](../wiki/invariants.md#inv-1), [INV-2](../wiki/invariants.md#inv-2) |
| Network split | The report endpoint is public. The dashboard and registration are internal only. This plan builds the split into the code; the deploy plan has to prove it on real hosting | [INV-3](../wiki/invariants.md#inv-3) |
| Clock | Last seen and state use only the server's receive time | [INV-4](../wiki/invariants.md#inv-4) |
| Thresholds | Stale after 30 s with no accepted report, offline after 2 min, live again on the next accepted report. This holds even when no requests arrive. The time of each state change is recorded and shown | [INV-5](../wiki/invariants.md#inv-5); slice-map, slice 2 |
| Board layout | **Observed by the board:** state, last seen, last state change. **Reported by the agent:** status string and when it was sent, under a visible "reported by the agent" label | [INV-8](../wiki/invariants.md#inv-8) |
| Out of this plan | Deploy, ordering and restart rules (slice 3), delete and registering from the board (slice 4), persistence, user auth, alerts, history | slice-map; decisions.md; owner |
| Report endpoint | `POST /v1/reports` with the token in `Authorization: Bearer <token>`. JSON body: `{"run_id": string, "seq": integer ≥ 0, "status": string, "sent_at"?: RFC 3339}` | Owner confirmed, on this plan. `/v1` leaves room to change the contract later. A header keeps the token out of request bodies |
| Required fields | `run_id`, `seq` and `status` are required and validated now | Owner confirmed, on this plan. Making a field required later would break agents that never sent it |
| `sent_at` | Optional. Shown only under "Reported by the agent". Never used for last seen or state | Owner confirmed, on this plan. The board must show when the agent sent its status, but [INV-11](../wiki/invariants.md#inv-11) lists no field for it |
| Status length | 1,024 characters at most. Longer reports are rejected, not truncated | Owner confirmed, on this plan. Keeps the board readable, and the limit is visible to whoever writes the agent |
| Responses | `204` when accepted. `401` for a missing or wrong token, with the same body in both cases. `400` for a malformed body or a status that is too long | Owner confirmed, on this plan. The same `401` doesn't reveal which tokens exist |
| Boundaries | Stale once 30 s or more have passed since the last accepted report; offline once 120 s or more have passed | Owner confirmed, on this plan. The sources didn't say whether the boundaries are inclusive |
| Agent that never reported | Shown as "never reported", with no state and no state-change time | Owner confirmed, on this plan. Calling such an agent offline would suggest it once worked |

## Proposed, to confirm before building

My recommendations for implementation details the sources leave open. Neither one affects the report contract.

| Choice | Recommendation | Reason |
| --- | --- | --- |
| Token | 32 random bytes from `node:crypto`, base64url. Stored as a SHA-256 hash and looked up by that hash | A high-entropy token makes a fast hash safe and allows a direct lookup |
| Running TypeScript | Run `.ts` with Node's built-in type stripping, and type-check with `tsc --noEmit`. TypeScript is the only dev dependency, and there is no build step | Keeps it tiny. Constraints: only erasable syntax (no `enum`, `namespace` or parameter properties), and imports use `.ts` extensions. On Node before 22.18 (this machine has 22.14.0), it needs `--experimental-strip-types` |

## Open questions

- **Wiki and decisions.md are now behind.** Deferred by the owner. Answers on this plan change or add to what they record: our staff watch the board, SSE replaces polling, the display name is optional, and the report contract, boundaries and never-reported display are now fixed. Update them when this plan lands, along with the invariant enforcement points.
- **Hosting, and proving the network split on it.** You decide, before the deploy plan. Nothing in this plan is blocked by it.

## Approach

All local, in one Node process.

- **Store interface.** Five operations: `createAgent`, `findByTokenHash`, `recordReport`, `setState`, `list`. The first implementation keeps a `Map` in memory. Each agent holds its ID, optional name, token hash, latest report (run ID, seq, status, `sent_at`, receive time), state and state-change time.
- **Two listeners.**
  - **Public** (for example `:8080`) serves only `POST /v1/reports`; every other path gets 404.
  - **Internal**, bound to `127.0.0.1` (for example `:8081`), serves three routes: `POST /internal/agents` (body `{"name"?: string}`, returns `{"agent_id", "token"}` once), `GET /` for the dashboard and `GET /events` for SSE.
- **Report handling.** Hash the token and look the agent up. Validate the body. Record the report with the server's receive time. If the agent was stale or offline, set it to live. Then broadcast.
- **State.** A pure function `stateAt(lastSeen, now)` returns live, stale or offline. A ticker runs every second, applies that function to every agent, and records and broadcasts any change. That is how a silent agent still changes state. The clock is injected, so tests can drive both the function and the ticker with a fake clock.
- **SSE.** When a dashboard connects, and after any change, the server sends the full agent list as one `data:` event. At v1 scale a full list is simpler than sending only what changed, and a reconnecting `EventSource` gets a fresh copy automatically. A report reaches the board as soon as it is accepted. A status change in the agent therefore shows within one report interval (10 s at most), which closes the earlier 15 s gap.
- **Dashboard.** One static HTML page with inline script and no build. It renders the list from each event and updates the "N s ago" text locally every second.
- **Sample agent.** A short TypeScript script. It takes a token and a status, generates a UUID run ID at startup, and reports every 10 s with `seq` counting up from 0. Registration is a `curl` to the internal endpoint.

**What stays compatible:** the report contract is meant to last through v1. Slices 3 and 4 add server-side rules only. Moving the store to persistent storage only replaces the implementation behind the interface.

**Restart caveat:** this plan has no ordering check, so a restarted agent that starts at seq 0 is accepted. A late report can also overwrite a newer one. Slice 3 adds the run ID and sequence rules, which keep restarts working.

## Slices

1. **Store, registration and report endpoint.** ✅ **Done** (2026-11-29): `test/slice1.test.ts`, 8 tests passing, `tsc --noEmit` clean. Built with both "Proposed" choices above as recommended. Done when `node:test` shows:
   - Registering returns an ID and token, and the store holds the token's hash, never the token.
   - A missing, wrong or malformed token gets `401` and changes nothing.
   - A bad body or a status that is too long gets `400`.
   - An accepted report sets last seen from the injected clock, and a deliberately wrong `sent_at` doesn't change it.
   - The public listener returns 404 for `/`, `/events` and `/internal/agents`.
2. **Live dashboard and sample agent.** ✅ **Done** (2026-11-29): `test/slice2.test.ts`, 5 tests passing (13 in total), `tsc --noEmit` clean, now including `scripts/`. Checked locally: two sample agents appeared on `/events` within about 1 s of starting. Restarting one with "degraded" pushed the change to a connected stream within about 1 s. Headless Chrome rendered the two groups and showed the unnamed agent by its ID. The board doesn't show state or the time of the last state change yet; those come in slice 3. Done when:
   - Run locally, a registered sample agent appears on the dashboard within 10 s of starting.
   - Restarting it with a new status shows the change within 10 s, without reloading the page.
   - The two groups are visibly separate, and the agent group is labeled as reported by the agent.
   - An agent registered without a name is shown by its ID.
   - A test reads `/events` and receives the list after a report.
3. **Live / stale / offline.** ✅ **Done** (2026-11-29): `test/slice3.test.ts`, 6 tests passing (19 in total), `tsc --noEmit` clean. Breaking the 30 s boundary (`>=` to `>`) makes 4 of them fail. A state change records the exact boundary time (last seen + 30 s or + 120 s), not the tick that noticed it. A first report counts as a change to live. Checked locally against a real server, reading `/events`: the sample agent was last seen at 08:55:44 and then killed. It went stale at 08:56:14 and offline at 08:57:44, each pushed within about 1 s with no requests arriving. It was live again on restart (08:57:51). Headless Chrome showed the new State and State changed columns, but the agent rows were not checked in a browser: the dump ran before the first event arrived. Done when:
   - Fake-clock tests show live at 29.9 s, stale at 30 s, offline at 120 s, and live again after a new report, with the state-change time recorded at each transition.
   - A ticker test shows a silent agent changes state and is broadcast with no incoming request.
   - Locally, killing the sample agent turns it stale at about 30 s and offline at about 2 min on the open dashboard, and restarting it turns it live again. The board shows when the state last changed.

## How we will know it works

Locally: start the server and open the dashboard on `127.0.0.1`. Register two agents with `curl`, one with a name and one without. Then:

1. Start both sample agents. Both appear within 10 s, live, with last seen updating.
2. Restart one with status "degraded". Within 10 s the board shows "degraded" under "reported by the agent", and its state stays live.
3. Kill the other. It shows stale at about 30 s and offline at about 2 min, each with its state-change time. Restart it, and it is live again.
4. `curl` the public port with a wrong token: `401`, and the board doesn't change. `curl` the public port for `/` and `/events`: 404.
5. `npm test` and `tsc --noEmit` both pass.

When this plan lands, update [invariants.md](../wiki/invariants.md) with the enforcement point and proof for INV-1, INV-2, INV-4, INV-5, INV-8, INV-9 and INV-11. INV-3 gets its code-level proof only; the deploy plan still has to prove it on real hosting. Also record the confirmed report contract and the owner's answers above in the wiki.
