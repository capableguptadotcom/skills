# Payment Service wiki

> **Status: Observed from code, not accepted.** This wiki was recovered by reading the repository. It describes what the code does today. It is not an approved specification, and nobody has reviewed or accepted it.
>
> **Revision read:** `d640704` ("Install skills pack", 2026-11-29) on branch `feature/change-db`, clean working tree. Read on 2026-11-29.
>
> **Labels.** Every claim is *Observed* (the code or a file in the repo says it) unless it is marked *Inferred* (the evidence suggests it, but it was not run) or *Unknown* (no source says). Nothing here was executed: no server, test, build or request was run.

## What it is

A FastAPI service that creates payments through two gateways, Stripe (payment intents) and Razorpay (orders), records them in a SQL database, takes gateway webhooks to mark payments succeeded or failed, and issues full or partial refunds. Callers authenticate with an HS256 JWT that some other system issues; the service only checks tokens. The code lives in [`payment_service/`](../../payment_service/).

## Reading order

1. [Architecture](architecture.md): components, what each owns, external services, deployment.
2. [Domain](domain.md): payments, transactions, refunds, webhook events, idempotency keys, and their states.
3. [Design: payment lifecycle](designs/payment-lifecycle.md): one payment from creation through webhook to refund, with failure paths.
4. [Invariants and gaps](invariants.md): the rules that hold, where code enforces them, and **the documented rules that nothing enforces**.
5. [Verification and risk](verification.md): what is proven (nothing by tests), and risks at trust boundaries.
6. [Decisions](decisions/): accepted decision records ([0001 Alembic](decisions/0001-schema-changes-through-alembic.md), [0002 reject JWTs without `exp`](decisions/0002-reject-jwt-without-exp.md)).
7. [Planned fixes](plans.md): work that would close gaps against accepted rules. Not built yet.

## Part of the repository read

All tracked files under `payment_service/`, plus [`Dockerfile`](../../Dockerfile), [`.github/workflows/docker-build.yml`](../../.github/workflows/docker-build.yml), [`.pre-commit-config.yaml`](../../.pre-commit-config.yaml), [`.gitignore`](../../.gitignore), [`.dockerignore`](../../.dockerignore), [`README.md`](../../README.md) and [`AGENTS.md`](../../AGENTS.md). Not read: `payment_service/uv.lock`, and the agent skill files under `.agents/` and `.claude/`, which are tooling and not part of the service.

## Main sources

- Code: [`payment_service/`](../../payment_service/)
- Stated intent: [`README.md`](../../README.md) and [`AGENTS.md`](../../AGENTS.md). Where they disagree with the code, the [gaps](invariants.md#gaps-documented-rules-nothing-enforces) list it.
- Decision records: [`decisions/`](decisions/), started 2026-11-29. No specs or glossary exist. Reasons for earlier design choices are *Unknown* unless one of the two documents above gives one.

## Open questions

- Do the auth service's JWTs always carry `exp`, and with what lifetime? *Unknown* (the issuer is answered below).
- Where do tests live? [`pytest.ini`](../../payment_service/pytest.ini) points to `tests/`, which does not exist and is listed in [`.gitignore`](../../.gitignore). *Unknown.*
- The branch is `feature/change-db`, but HEAD has no database change relative to its history. What change is planned? *Unknown* (The engineer does not know either, 2026-11-29).
- Which deployment is production? The only workflow deploys `develop` to a self-hosted runner with `DEV_SECRETS`. *Unknown.*

## Answered

- *2026-11-29, The engineer:* Stripe-for-USD / Razorpay-for-INR is a business rule, not a convention; a mismatched currency must be rejected. The code does not do this yet ([G-1](invariants.md#gaps-documented-rules-nothing-enforces); fix [F-1](plans.md#f-1-reject-a-currency-that-doesnt-match-the-gateway)). Stripe is still live for USD, so the top-level README's "Razorpay (INR)" opening line is incomplete.
- *2026-11-29, The engineer:* JWTs are issued by the team's separate auth service (token creation in this repo is commented out). The service must reject a token with no `exp`; the code does not do this yet. Decision [0002](decisions/0002-reject-jwt-without-exp.md); gap [G-17](invariants.md#gaps-documented-rules-nothing-enforces); fix [F-2](plans.md#f-2-reject-tokens-without-exp).
- *2026-11-29, The engineer:* Schema changes so far were applied to the database by hand. From now on, Alembic migrations are the rule; none exist yet. Decision [0001](decisions/0001-schema-changes-through-alembic.md); gap [G-7](invariants.md#gaps-documented-rules-nothing-enforces); fix [F-3](plans.md#f-3-set-up-alembic).
- *Not answered:* refund limits and refund idempotency (should all refunds together be capped at the payment amount, and should refunds need an `Idempotency-Key`?). The review stopped before an answer. See [INV-8](invariants.md#rules-the-code-enforces) and [verification](verification.md#risks-at-trust-boundaries).
