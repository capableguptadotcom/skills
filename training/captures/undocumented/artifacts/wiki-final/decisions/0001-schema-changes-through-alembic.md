# 0001. Schema changes go through Alembic migrations

| Field | Value |
|---|---|
| Status | Accepted |
| Date | 2026-11-29 (the date The engineer gave the decision in a wiki review) |
| Scope | Database schema for every table in [`db/models.py`](../../../payment_service/db/models.py), in every environment |
| Authority | The engineer, 2026-11-29 |

## Choice

Every change to the database schema from now on is made with an Alembic migration that is committed to the repository. Nobody changes the schema by hand.

## Context and reason

- `AGENTS.md` and `README.md` already said the schema is managed with Alembic (`python db/migrate.py upgrade`), but neither `db/migrate.py` nor any Alembic configuration exists. The only schema tool is [`db/create_tables.py`](../../../payment_service/db/create_tables.py) (`create_all`), which creates missing tables and never alters existing ones. See [G-7](../invariants.md#gaps-documented-rules-nothing-enforces).
- The engineer said past schema changes were applied to the database by hand.
- Why Alembic rather than another tool: *Unknown*. No source gives a reason beyond the existing documentation.

## Alternatives

None recorded.

## Consequences

- Alembic must be set up before the next schema change. The work is [F-3](../plans.md#f-3-set-up-alembic).
- Because past changes were made by hand, the deployed schema may differ from `db/models.py` (*Inferred*). The first migration (the baseline) has to be checked against the live database before anyone stamps it as applied.
- `create_tables.py` (`create_all`) conflicts with this choice for any database that already exists. Whether to keep it for empty development databases is *Unknown*.
- CI ([`.github/workflows/docker-build.yml`](../../../.github/workflows/docker-build.yml)) runs no migrations today. Who runs them during a deploy, and when, is *Unknown*.

## Links

- Gap: [G-7](../invariants.md#gaps-documented-rules-nothing-enforces)
- Planned fix: [F-3](../plans.md#f-3-set-up-alembic)
- Related open question: what the `feature/change-db` branch is for ([index](../README.md#open-questions))
