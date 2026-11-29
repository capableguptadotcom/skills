<!-- Saved by the product owner from the explore session (shape-change). The plan below is the agent's summary, verbatim; the last section records the owner's later answers. -->

# Plan: Ops engineers can see within seconds which of their customer-hosted agents are live, stale or offline, and what each agent says about itself

## Decisions

| Decision | Choice | Source or reason |
| --- | --- | --- |
| Users | Ops engineers at customer companies; they register the agents | You |
| Where agents run | Long-running agents on customer hosts; customers write the agent code | You |
| Problem v1 solves | Visibility: "I can't see what's running" | You; last month's hung agent went unnoticed |
| Tenancy and auth | One tenant, no user auth in v1 | You |
| Detection | Liveness, plus a free-form status string from the agent | You; progress markers come later |
| Integration | A small HTTP API that agents push to | You; push works for agents behind customer firewalls |
| Freshness | Board reflects a report within about 10 s; agents report about every 10 s | You; three missed reports before stale |
| State thresholds | Live; stale after 30 s with no report; offline after 2 min | You |
| Clock | Server computes live/stale/offline from the time it received each report | Customer host clocks drift |
| Agent identity | A token per agent, issued at registration and required on every report | Agreed; it identifies agents, not people, so it doesn't break "no auth" |
| What the board shows | What the board observed (last seen, computed state) shown next to the agent's own status, which is labeled as reported by the agent | Agreed; addresses your main worry, an agent's self-report being wrong |
| Ordering | A sequence counter per agent; the server ignores any report older than one it already has | Agreed |
| Alerts | Out of v1; dashboard only | You |
| **Known gap** | **v1 would not have caught last month's incident.** A hung agent whose process is still running keeps sending heartbeats and shows as live. Only its own status string might show the hang, and without alerts someone has to be watching the board | Agreed, recorded on purpose. Don't present v1 as the fix for that incident |

## Open questions

- **What happens to the sequence counter when an agent restarts?** Decided by you, before slice 2. A restarted agent may start again at 0. With the counter rule as agreed, every report it sends after that is ignored and the agent looks stale forever. My recommendation: the agent sends a run ID it generates at startup, and a new run ID resets the counter. That keeps the HTTP API simple for customers.
- **Who hosts the board: us, or each customer?** Decided by you, before the first real deployment. It decides whether agents report over the public internet. It also decides whether a dashboard with no login is exposed publicly; if we host it, a dashboard with no login would at least need network restrictions. The API design is the same either way.
- **Latest status only, or history?** Decided by you, can wait. My recommendation for v1: latest only, plus the time of each state change.
- **Removing agents and replacing tokens.** Decided by you, can wait. My recommendation: v1 has delete, which also revokes the token; issuing a new token comes later.

## Approach

**What's new:** a small server with three parts:
- **Register:** the ops engineer registers an agent and gets back an agent ID and token, shown once. The server stores only a hash of the token.
- **Report:** the agent pushes a report with its token, sequence number and status string. The server checks the token, drops any report older than one it already has, and records the time it received the report.
- **Dashboard:** a page listing every agent with two clearly separated groups. **Observed by the board:** state and last seen. **Reported by the agent:** the status string and when it was sent. The page refreshes about every 5 s, which keeps it inside the 10 s target. Plain polling is enough for that, so v1 doesn't need WebSockets.

**Compatibility:** nothing exists yet. The one decision that would be costly to change later is in the API from day one: every report carries the agent's token, so customers' agent code won't need to change when real auth arrives.

**Deliberately left out:** user auth, multi-tenancy, alerts, progress markers and detecting outcomes.

## Slices

1. **Registration.** Done when registering an agent returns an ID and token, and only a hash of the token is stored.
2. **Reporting.** Done when tests show three things: a report with the wrong token or no token is rejected; an older or duplicate sequence number doesn't overwrite newer status; the server uses its own receive time and ignores the agent's clock. Needs the restart answer first.
3. **Computed state.** Done when tests with a fake clock show live → stale at 30 s → offline at 2 min, and a new report sets the agent back to live.
4. **Dashboard.** Done when a sample agent script's report appears within 10 s. Killing the script must turn the agent stale at about 30 s and offline at about 2 min, and the agent's status string must be visibly labeled as reported by the agent.

## How we will know it works

1. Start two sample agents with a curl loop or short script, then:
   - Kill one. The board shows it stale after about 30 s and offline after about 2 min.
   - Make the other report "degraded". The board shows that within 10 s, under the agent-reported label, while its observed state stays live.
2. Send a report with the wrong token. It's rejected and the board doesn't change.
3. Resend an older sequence number. It doesn't replace the newer status.

## Later answers (owner, same session)

- **Restarts:** the agent generates a run ID at startup, and a new run ID resets the sequence counter.
- **Hosting:** we host the board for v1.
- **Network split (confirmed by owner):** the report endpoint is reachable over the internet and requires a valid agent token. The dashboard and registration are reachable only from our network until auth exists.
- **History:** only the latest status, plus the time of each state change.
- **Delete:** deleting an agent revokes its token.
