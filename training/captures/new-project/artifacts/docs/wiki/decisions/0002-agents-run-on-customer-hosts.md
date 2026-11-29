# ADR-0002: Agents are long-running processes on customer hosts, written by customers

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | Decision date Unknown. Recorded in [docs/decisions.md](../../decisions.md), committed 2026-11-29 (`4cccd0e`); this record captured 2026-11-29 |
| Scope | Where agents run and who owns their code; everything that crosses the customer/AgentBoard boundary |
| Authority | Product owner, in the explore session |

## Choice

Agents are long-running processes on customer hosts, and customers write the agent code. AgentBoard provides the API they report to; the sample agent script in the slice plans is a test tool, not a product deliverable (Inferred).

## Context and reason

Stated by the product owner as a fact about the users' environment (decisions.md, Where agents run). The problem v1 solves is visibility of what is running on those hosts; last month a hung agent went unnoticed. Why agents run there rather than somewhere we control: Unknown; the source treats it as given.

## Alternatives

None recorded.

## Consequences

- AgentBoard cannot reach into customer networks, so agents push ([ADR-0001](0001-agents-push-heartbeats.md)).
- Customer host clocks drift, so state uses server receive time only ([INV-4](../invariants.md#inv-4)).
- We can't change customers' agent code, so the report API must stay stable; the token is required from day one so real auth later needs no agent change ([INV-11](../invariants.md#inv-11)).
- Agent processes restart on their own schedule, which is why each run has a run ID that resets the sequence counter ([INV-7](../invariants.md#inv-7)) (Inferred link; the source states the restart rule, not this cause).
- An agent's self-reported status may be wrong, so the board labels it as reported by the agent and shows it beside what it observed ([INV-8](../invariants.md#inv-8)).
- Hosting the board ourselves means agents report over the public internet (decisions.md, Hosting and Network split).

## Links

- Source: [docs/decisions.md](../../decisions.md), rows Users, Where agents run, Clock, What the board shows; later answers
- Glossary: [Agent](../glossary.md#agent)
- Code and tests: none yet
