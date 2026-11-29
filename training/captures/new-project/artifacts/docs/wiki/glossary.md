# Glossary

Source: [docs/decisions.md](../decisions.md) and [docs/plans/slice-map.md](../plans/slice-map.md). Rules about these terms live in [invariants.md](invariants.md), not here.

## Agent

A long-running process on a customer host, written by the customer, that reports to AgentBoard ([ADR-0002](decisions/0002-agents-run-on-customer-hosts.md)).

- **Identity:** an agent ID and a token, both issued at registration. The token identifies the agent, not a person, so it doesn't count as user auth.
- **Lifecycle:** registered → reporting (live / stale / offline, see *State*) → deleted. Deleting an agent revokes its token.
- **Run:** one execution of the agent process. The agent generates a new **run ID** at each startup.
- Not to be confused with the *AI agents* in this repository's skills pack (`.agents/`), which are unrelated tooling.

## Registration

The act by which an ops engineer adds an agent to the board. It returns the agent ID and token; the token is shown once, and the server stores only a hash of it. Registration is reachable only from our network until auth exists. In slice 1 it can be a bare internal endpoint or script; from slice 4 ops engineers register from the board.

## Heartbeat

The periodic **report** an agent pushes to the report endpoint, about every 10 s ([ADR-0001](decisions/0001-agents-push-heartbeats.md)). The sources mostly say "report"; "heartbeat" appears once, as a synonym. In this wiki the two mean the same message.

A report carries: the agent's token, its run ID, a sequence number, and a status string. The server stamps it with its own **receive time**; that time, not anything the agent sends, drives *State*. Field names and wire format: Unknown.

A heartbeat proves only that the process can still send reports. It does not prove the agent is doing useful work (see the Known gap in the [wiki index](README.md#known-gap)).

## Status

**Ambiguous: the sources use "status" for two different things.** Say which one you mean.

| Term | Meaning | Who produces it | Dashboard group |
| --- | --- | --- | --- |
| **State** (computed state, "live status") | One of `live`, `stale`, `offline`, computed by the server from the receive time of the last accepted report | The server | Observed by the board |
| **Status string** (agent-reported status) | Free-form text the agent sends in each report, describing itself (e.g. "degraded"). Only the latest is kept | The agent | Reported by the agent |

The two are independent: an agent can be `live` while its status string says "degraded".

### State transitions

| From | To | When |
| --- | --- | --- |
| (registered, never reported) | Unknown | Not stated in any source |
| live | stale | 30 s with no accepted report |
| stale | offline | 2 min with no accepted report |
| stale or offline | live | A new accepted report arrives |

The time of each state change is recorded and shown. Whether a boundary is inclusive (exactly 30 s): Unknown.

## Related terms

- **Last seen:** the server receive time of the last accepted report.
- **Sequence number:** a per-agent counter in each report. Within one run, a report older than or equal to one already accepted is dropped. A new run ID resets it.
- **Board / dashboard:** the page that lists every agent. Used interchangeably in the sources.
- **Ops engineer:** the user; an operations engineer at a customer company.
