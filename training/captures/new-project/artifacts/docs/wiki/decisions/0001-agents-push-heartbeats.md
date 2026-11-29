# ADR-0001: Agents push heartbeats to a small HTTP API

| Field | Value |
| --- | --- |
| Status | Accepted |
| Date | Decision date Unknown. Recorded in [docs/decisions.md](../../decisions.md), committed 2026-11-29 (`4cccd0e`); this record captured 2026-11-29 |
| Scope | Integration between customer agents and AgentBoard; the report endpoint |
| Authority | Product owner, in the explore session |

## Choice

Agents push a report (heartbeat) to a small HTTP API about every 10 s; AgentBoard never calls out to agents.

## Context and reason

Agents run on customer hosts behind customer firewalls ([ADR-0002](0002-agents-run-on-customer-hosts.md)). Source reason: "push works for agents behind customer firewalls" (decisions.md, Integration). The 10 s interval comes from the freshness target: the board should reflect a report within about 10 s, and three missed reports mark an agent stale (decisions.md, Freshness).

## Alternatives

None recorded. The reason implies that AgentBoard polling agents was considered and rejected because of firewalls (Inferred).

## Consequences

- The report payload is the contract customers write code against and is costly to change, so it carries token, run ID, sequence number and status string from day one ([slice-map.md](../../plans/slice-map.md), slice 1; [INV-11](../invariants.md#inv-11)).
- The report endpoint must be reachable from the public internet and must require a valid agent token ([INV-1](../invariants.md#inv-1), [INV-3](../invariants.md#inv-3)).
- A silent agent sends no request, so state must be computed without a triggering report ([INV-5](../invariants.md#inv-5)).
- Reports can arrive late or out of order, which requires the sequence and run ID rules ([INV-6](../invariants.md#inv-6), [INV-7](../invariants.md#inv-7)) (Inferred link; the source states the rules, not this cause).
- A heartbeat proves the process can send, not that it works: the [Known gap](../README.md#known-gap).

## Links

- Source: [docs/decisions.md](../../decisions.md), rows Integration and Freshness
- Glossary: [Heartbeat](../glossary.md#heartbeat)
- Code and tests: none yet
