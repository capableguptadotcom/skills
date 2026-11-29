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

## Part of the repository read

All tracked files under `payment_service/`, plus [`Dockerfile`](../../Dockerfile), [`.github/workflows/docker-build.yml`](../../.github/workflows/docker-build.yml), [`.pre-commit-config.yaml`](../../.pre-commit-config.yaml), [`.gitignore`](../../.gitignore), [`.dockerignore`](../../.dockerignore), [`README.md`](../../README.md) and [`AGENTS.md`](../../AGENTS.md). Not read: `payment_service/uv.lock`, and the agent skill files under `.agents/` and `.claude/`, which are tooling and not part of the service.

## Main sources

- Code: [`payment_service/`](../../payment_service/)
- Stated intent: [`README.md`](../../README.md) and [`AGENTS.md`](../../AGENTS.md). Where they disagree with the code, the [gaps](invariants.md#gaps-documented-rules-nothing-enforces) list it.
- No decision records, specs or glossary exist in the repo. Reasons for design choices are *Unknown* unless one of the two documents above gives one.

## Open questions

- Who issues the JWTs, with what claims and lifetime? Token creation is commented out in [`payments.py`](../../payment_service/app/api/v1/payments.py). *Unknown.*
- Is the Stripe-for-USD / Razorpay-for-INR split a business rule or a convention? `AGENTS.md` states it; the code does not check it. *Unknown.*
- The top-level README says "processing payments through Razorpay (INR)" and then lists Stripe as well. Is Stripe still in use? *Unknown.*
- How is the schema migrated? `AGENTS.md` names `db/migrate.py` and Alembic; the file does not exist. Only [`create_tables.py`](../../payment_service/db/create_tables.py) exists. *Unknown.*
- Where do tests live? [`pytest.ini`](../../payment_service/pytest.ini) points to `tests/`, which does not exist and is listed in [`.gitignore`](../../.gitignore). *Unknown.*
- The branch is `feature/change-db`, but HEAD has no database change relative to its history. What change is planned? *Unknown.*
- Which deployment is production? The only workflow deploys `develop` to a self-hosted runner with `DEV_SECRETS`. *Unknown.*
