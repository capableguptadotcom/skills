# Planned fixes

> **Status: Planned, not started.** These are fixes the owner asked to have recorded on 2026-11-29. None has been built. The rest of the wiki describes the code as it is today; this page describes work still to do. Revision `1165465`.

Each fix closes a gap where the code breaks a rule The engineer accepted. No dates, assignees or priority order were given, so each is *Unknown*.

## F-1. Reject a currency that doesn't match the gateway

- **Rule:** Stripe takes USD only and Razorpay takes INR only. A create request with any other currency is rejected. Confirmed as a business rule by The engineer on 2026-11-29; already stated in `AGENTS.md` and `README.md`.
- **Gap:** [G-1](invariants.md#gaps-documented-rules-nothing-enforces). Today either create endpoint in [`app/api/v1/payments.py`](../../payment_service/app/api/v1/payments.py) accepts any 3-character currency.
- **Where:** the two create endpoints, or the schema they use in [`schemas/payment.py`](../../payment_service/schemas/payment.py).
- **Not yet decided** (*Unknown*): the HTTP status for a rejection (for example 400 or 422), and whether the check runs before the `Idempotency-Key` is used up ([INV-3](invariants.md#rules-the-code-enforces)).
- **Done when:** a test shows `POST /api/v1/payments/stripe/create-intent` with `inr` and `POST /api/v1/payments/razorpay/create-order` with `usd` are both rejected without calling the gateway or writing a `Payment`, and that `usd` and `inr` on their own gateways still succeed. Then move G-1 to the enforced rules in [invariants](invariants.md).

## F-2. Reject tokens without `exp`

- **Decision:** [0002](decisions/0002-reject-jwt-without-exp.md).
- **Gap:** [G-17](invariants.md#gaps-documented-rules-nothing-enforces).
- **Where:** `decode_jwt_token` in [`core/security.py`](../../payment_service/core/security.py).
- **Before deploying:** check that the auth service always sets `exp`, or its callers will start getting 401.
- **Done when:** tests show that a validly signed token with no `exp` gets 401, an expired token gets 401, and a valid token with a future `exp` is accepted. Then add the rule to [INV-1](invariants.md#rules-the-code-enforces) and close G-17.

## F-3. Set up Alembic

- **Decision:** [0001](decisions/0001-schema-changes-through-alembic.md).
- **Gap:** [G-7](invariants.md#gaps-documented-rules-nothing-enforces).
- **Where:** a new Alembic configuration under [`payment_service/`](../../payment_service/), and the `db/migrate.py` wrapper that `AGENTS.md` already describes (or a correction to `AGENTS.md` if the command differs).
- **Before applying:** compare the live database with [`db/models.py`](../../payment_service/db/models.py). Past changes were made by hand, so the baseline migration must match what is actually deployed.
- **Not yet decided** (*Unknown*): whether CI or a person runs migrations during deploys, and whether `create_tables.py` stays.
- **Done when:** `alembic upgrade head` on an empty database produces the schema in `db/models.py`, the baseline has been checked against the live database, and the deploy steps say where migrations run. Then close G-7.
