# System map

Status: **planned**. No code exists at revision `5272732`, so no component has a location in the source yet. Source for everything below: [docs/decisions.md](../decisions.md) unless noted.

```text
 Customer network                    Public internet           Our network (hosted by us)
 ┌──────────────────────┐                                     ┌─────────────────────────────────────┐
 │ Agent (customer code)│── report: token, run ID, seq, ─────▶│ Report endpoint (public)            │
 │ long-running process │   status string, ~every 10 s        │   checks token, ordering            │
 └──────────────────────┘                                     │   records server receive time       │
                                                              │              │                      │
                                                              │              ▼                      │
                                                              │ Agent store (authoritative state)   │
                                                              │   token hash, run ID, last seq,     │
                                                              │   last seen, latest status,         │
                                                              │   time of each state change         │
                                                              │              ▲                      │
                                                              │  ┌───────────┴──────────┐           │
 Ops engineer ──── (access path: Unknown, see open question) ─┼─▶│ Registration         │           │
                                                              │  │ Dashboard (polls ~5s)│           │
                                                              │  └──────────────────────┘           │
                                                              │   internal only until auth exists   │
                                                              └─────────────────────────────────────┘
```

## Actors

| Actor | What they do | Source |
| --- | --- | --- |
| Ops engineer at a customer company | Registers agents, hands each its token, watches the board, deletes agents | decisions.md: Users |
| Agent | Customer-written, long-running process on a customer host. Pushes a report about every 10 s | [ADR-0002](decisions/0002-agents-run-on-customer-hosts.md) |

## Components

| Component | Owns | Calls / is called by | Reachability |
| --- | --- | --- | --- |
| Registration | Issuing the agent ID and token; storing only the token's hash; deleting an agent (which revokes its token) | Called by the ops engineer | Our network only, until auth exists |
| Report endpoint | Accepting or rejecting reports: token check, run ID / sequence ordering, stamping server receive time | Called by agents ([ADR-0001](decisions/0001-agents-push-heartbeats.md)) | Public internet; valid agent token required |
| State computation | Deriving live / stale / offline from the server receive time of the last report. Must be correct even when no reports arrive, since a silent agent triggers no request ([slice-map.md](../plans/slice-map.md), slice 2) | Reads the agent store | Internal |
| Dashboard | Showing every agent in two separated groups: **Observed by the board** (state, last seen, last state change) and **Reported by the agent** (status string, when it was sent). Refreshes about every 5 s by plain polling; no WebSockets in v1 | Reads the agent store | Our network only, until auth exists |
| Agent store | The authoritative state for every agent. Keeps only the latest status, plus the time of each state change | Written by registration and the report endpoint | Internal. Technology: Unknown |

## Boundaries and why

- **Push, not pull** across the customer/us boundary: agents sit behind customer firewalls. See [ADR-0001](decisions/0001-agents-push-heartbeats.md).
- **Server time, not agent time**, for state: customer host clocks drift. See [invariants](invariants.md#inv-4).
- **Network split:** only the report endpoint is public. The dashboard and registration have no login in v1, so they stay inside our network. Source: owner's later answers in decisions.md. The split must be in place from the first deploy ([slice-map.md](../plans/slice-map.md), slice 1).
- **Hosting:** we host the board for v1. Provider and region: Unknown.

## Out of v1

User auth, multi-tenancy (v1 is one tenant), alerts, progress markers, detecting outcomes, status history, issuing a replacement token. Source: decisions.md.

## Unknown

- How ops engineers reach the internal dashboard and registration (see [open questions](README.md#open-questions)).
- Tech stack, storage, deployment layout.
- Whether state is computed on read or by a background job. The source requires only that it be correct without incoming reports.
