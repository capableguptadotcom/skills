# AgentBoard wiki

AgentBoard lets ops engineers at customer companies see, within seconds, which of their customer-hosted agents are live, stale or offline, and what each agent says about itself. Agents push reports to a small HTTP API; a server computes each agent's state from when it received those reports; a dashboard shows that observed state next to the agent's own status string.

**Nothing is built yet.** Every page here describes decided intent, not code. No rule is enforced and no claim has been tested.

## Reading order

1. [System map](architecture.md): actors, components, what each owns, the network split
2. [Glossary](glossary.md): agent, registration, heartbeat, status, and related terms
3. [Invariants](invariants.md): rules a change must not break, and where each will be enforced
4. Decision records:
   - [ADR-0001: Agents push heartbeats to an HTTP API](decisions/0001-agents-push-heartbeats.md)
   - [ADR-0002: Agents are long-running processes on customer hosts, written by customers](decisions/0002-agents-run-on-customer-hosts.md)

## Sources

- [docs/decisions.md](../decisions.md): the explore-session plan and the owner's later answers. The main source for every page here.
- [docs/plans/slice-map.md](../plans/slice-map.md): the delivery order for v1. It replaces the four slices listed in decisions.md.

## Reading

- Revision: `5272732`, read 2026-11-29, clean working tree.
- Read: README.md, docs/decisions.md, docs/plans/slice-map.md. The rest of the repository is the installed skills pack (`.agents/`, `.claude/`), which is not part of the product.

## Known gap

**v1 would not have caught last month's hung-agent incident.** A hung agent whose process still runs keeps sending heartbeats and shows as live. Only its own status string might show the hang, and with no alerts someone must be watching the board. Source: Known gap in [decisions.md](../decisions.md). Don't present v1 as the fix for that incident.

## Open questions

| Question | Who decides, by when | Source |
| --- | --- | --- |
| How do customer ops engineers reach the board? The users are customer engineers, but the dashboard and registration are reachable only from our network until auth exists. Both can't hold unless customers get a way in (VPN, allow-listed IPs) or our staff watch the board for them. | Product owner, before slice 1 is deployed | [slice-map.md](../plans/slice-map.md) |
| Tech stack and storage | Whoever plans slice 1 | [slice-map.md](../plans/slice-map.md) |
| Report wire format: endpoint paths, field names, response codes, status-string length limit | Unknown | Not stated in any source |
| Exact comparison of run IDs (any different run ID resets, or only a "newer" one?) | Unknown | decisions.md says only "a new run ID resets the sequence counter" |
| Whether the 30 s and 2 min boundaries are inclusive | Unknown | Not stated |
| Where we host the board (provider, region) | Unknown | decisions.md says only "we host the board for v1" |
