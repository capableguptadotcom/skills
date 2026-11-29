# Slice map: AgentBoard v1

Source: [docs/decisions.md](../decisions.md). This map replaces the four slices listed there. Those slices were layers (registration, reporting, state, dashboard), and none of them was usable until the last one landed. Each slice here goes all the way from an agent's report to what an ops engineer sees on the board. They are ordered so the riskiest unknowns are settled first. None of them is planned in detail yet; plan each one when it starts.

Still true in every slice: **v1 would not have caught last month's hung-agent incident** (see the Known gap in decisions.md). Don't describe any slice as the fix for it.

## Slices

### 1. Walking skeleton: one agent, reporting through the real network path, visible on the board

- **What it proves:** the whole chain works on our hosting. A sample agent outside our network registers, pushes reports over the internet with its token, and an ops engineer sees it on the board within 10 s. The board shows last seen (observed by the board) separately from the status string, which is labeled as reported by the agent.
- **Risks it settles first:**
  - The report API is the contract customers write code against, and changing it later would be expensive. The payload is fixed now and includes everything later slices need: token, run ID, sequence number and status string. Slice 1 doesn't enforce the run ID or the sequence rules yet (slice 3 does), but it already accepts both fields.
  - The network split: the report endpoint is public, while the dashboard and registration are reachable only from our network. That split is in place from the first deploy, so the unauthenticated board is never exposed, not even briefly.
  - Token handling: a missing or wrong token is rejected, the token is shown once, and only its hash is stored. This is cheap to do now and risky to retrofit.
- **Minimal by design:** registration can be a bare internal endpoint or script. State is only "last seen", with no stale or offline yet.
- **Done when:** the sample agent script, run from a host outside our network, appears on the board within 10 s. Its status string changes within 10 s when the script changes it. A report with a wrong token is rejected and doesn't change the board. The dashboard can't be reached from the public internet.

### 2. Live / stale / offline

- **What it proves:** the product's core promise, which is seeing within seconds which agents have stopped reporting.
- **Risks it settles:** timing logic based on the server's receive time rather than the agent's clock. State must be correct even when no reports arrive, because nothing triggers a request when an agent goes silent. The time of each state change is recorded.
- **Done when:** killing the sample agent turns it stale at about 30 s and offline at about 2 min, and restarting it turns it live again. Tests with a fake clock cover each boundary. The board shows when the state last changed.

### 3. Ordering and restarts

- **What it proves:** reports arriving out of order can't overwrite newer status, and a restarted agent isn't ignored forever.
- **Risks it settles:** the sequence counter trap from decisions.md. A new run ID resets the counter, and inside the same run, older or duplicate sequence numbers are dropped.
- **Done when:** resending an older sequence number doesn't replace the newer status. A sample agent restarted with a new run ID that starts again at sequence 0 shows as live with its new status within 10 s.

### 4. Ops engineers manage their own fleet

- **What it proves:** an ops engineer can run the whole flow without us: register several agents, hand each one its token, see them side by side, and remove the ones they no longer need.
- **Risks it settles:** deleting an agent really revokes its token. The board stays readable with many agents.
- **Done when:** an ops engineer registers two agents from the board, and each token is shown once. Both agents report and appear side by side. Deleting one removes it from the board, and every later report with its token is rejected.

## Open questions

- **How do customer ops engineers reach the board?** You decide, before slice 1 is deployed. The decisions say the users are ops engineers at customer companies. They also say the dashboard and registration are reachable only from our network until auth exists. Both can't hold unless customer engineers get some way into our network (VPN, allow-listed IPs), or our own staff watch the board for customers in v1. The answer changes who "an ops engineer sees it" means in every slice's done-check.
- **Tech stack and storage.** This is for whoever plans slice 1. It isn't needed for the map.

## How we will know v1 works

These are the checks from decisions.md, run against the deployed board after slice 4:

1. Start two sample agents and kill one. The board shows it stale at about 30 s and offline at about 2 min. Make the other report "degraded". The board shows that within 10 s under the agent-reported label, and its observed state stays live.
2. A report with a wrong token is rejected, and the board doesn't change.
3. Resending an older sequence number doesn't replace the newer status. A restart with a new run ID is accepted.
