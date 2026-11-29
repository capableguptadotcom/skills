# Invariants and gaps

> **Status: Observed from code, not accepted.** Revision `d640704`. Claims are Observed unless marked Inferred or Unknown. See the [index](README.md).
>
> **Proof.** The repository has no tests (see [verification](verification.md)), so every rule below has the proof *none*. "Enforced" means the code was read and the check is there. It does not mean the check was run.
>
> **Owner.** No source names an owner for any rule, so the owner of each is *Unknown*. The column below names the code that enforces the rule.

## Rules the code enforces

| ID | Rule | Scope | Source of the rule | Enforced in | Exceptions and weak points |
|---|---|---|---|---|---|
| INV-1 | Every payments endpoint needs a valid HS256 JWT, signed with `SECRET_KEY`, that has a `user_id` claim. | `/api/v1/payments*` | `AGENTS.md` (Authentication) | [`core/security.py`](../../payment_service/core/security.py) `get_current_user`, `decode_jwt_token` | Webhooks, health, `/` and `/docs` are public by design (Observed in code; the reason is *Unknown*). A token without `exp` never expires; see G-3. |
| INV-2 | A user can read, list and refund only their own payments. | get, list, refund | Endpoint docstrings in [`payments.py`](../../payment_service/app/api/v1/payments.py) | [`payments.py`](../../payment_service/app/api/v1/payments.py) `get_payment`, `list_payments`, `create_refund` (filter on `Payment.user_id == current_user.id`) | Another user's payment returns 404, not 403. |
| INV-3 | Payment creation needs an `Idempotency-Key`, and each key can be used once. | Both create endpoints | `AGENTS.md` (Idempotency) | [`app/api/deps.py`](../../payment_service/app/api/deps.py) `idempotency_key_dependency`; the primary key on `idempotency_keys.key` in [`db/models.py`](../../payment_service/db/models.py) | The key is unique across all users, so another user's key returns 409. The key is used up even when the payment then fails (*Inferred*: even when the body fails validation). A replay gets 409, never the original response. Refunds have no idempotency key. |
| INV-4 | A webhook is processed only if its signature verifies. | Both webhook endpoints | `AGENTS.md` ("mandatory"), `README.md` | [`services/payment.py`](../../payment_service/services/payment.py) `verify_stripe_webhook_signature`, `verify_razorpay_webhook_signature` | Razorpay: the body is parsed as JSON before the check. Stripe with no `STRIPE_WEBHOOK_SECRET`: *Inferred* to fail with 500 rather than with a clear error. A bad signature returns **402**. |
| INV-5 | A webhook event is applied at most once. | Webhooks | `AGENTS.md` ("event deduplication") | `handle_stripe_webhook` and `handle_razorpay_webhook` look up `(gateway, event_id)` first; `webhook_events.event_id` is `unique` | Razorpay keys on the **payment** id, so a second, different event about the same payment is dropped. The column is unique across gateways, not per gateway. A concurrent duplicate gets a 500 (*Inferred*). |
| INV-6 | A payment's status changes only from `PENDING`, to `SUCCEEDED` or `FAILED`. | Webhook handlers | Code only | `handle_*_webhook` (`payment.status == PaymentStatus.PENDING` guard) | The create path sets `FAILED` directly when the gateway call raises; the payment is `PENDING` at that point. |
| INV-7 | Only a succeeded payment can be refunded. | Refund | Code only | [`payments.py`](../../payment_service/app/api/v1/payments.py) `create_refund` | — |
| INV-8 | A refund's amount is greater than 0 and not more than the payment's amount. | Refund | Code (`schemas.RefundRequest`, and the message "Refund amount cannot exceed payment amount") | [`schemas/payment.py`](../../payment_service/schemas/payment.py) `RefundRequest` (`gt=0`); `PaymentService.create_refund` | Checks **each refund alone**. Several partial refunds can add up to more than the payment; nothing here stops it, and only the gateway might. Rejections return 402. |
| INV-9 | A payment amount is an integer greater than 0, in the smallest currency unit. Pagination is `page ≥ 1` and `1 ≤ per_page ≤ 100`. | Create, list | Schema descriptions | [`schemas/payment.py`](../../payment_service/schemas/payment.py) `PaymentIntentCreateRequest`; `list_payments` `Query` bounds | No upper bound on the amount. |
| INV-10 | A gateway reference (`payment_intent_id`, `order_id`) belongs to at most one payment. | DB | Code only | `unique=True` in [`db/models.py`](../../payment_service/db/models.py) | Holds only if the tables were created from these models. |
| INV-11 | The service does not start without `DATABASE_URL`. | Startup | `AGENTS.md` ("Required") | [`db/base.py`](../../payment_service/db/base.py) raises `ValueError` at import | — |

## Gaps: documented rules nothing enforces

Each rule below is stated in a document or a code comment, but no code enforces it. The documented rule is kept as written; this page does not decide whether the document or the code is right. Status: *Observed* unless marked.

| ID | Documented rule | Where it is stated | What the code does instead |
|---|---|---|---|
| G-1 | Stripe is for USD payments (US customers); Razorpay is for INR payments (Indian customers). | `AGENTS.md` Architecture; `README.md` Features | Either create endpoint accepts any 3-character currency. The caller picks the gateway by choosing the URL. |
| G-2 | `currency` is an ISO currency code. | `schemas/payment.py` field description | Only the length (3) is checked. `"abc"` is accepted and sent to the gateway. |
| G-3 | JWTs have a configurable expiry, 30 minutes by default; the algorithm is configurable. | `README.md`; `AGENTS.md`; `config.yml` `jwt.access_token_expire_minutes`, `jwt.algorithm` | The `jwt` section of the YAML is never read. HS256 is hard-coded. The service issues no tokens, so it cannot set an expiry. `python-jose` checks `exp` only when the token has one, so a token without `exp` is valid forever (*Inferred* from library behavior). |
| G-4 | `SECRET_KEY` is required. | `AGENTS.md` | Not checked at startup. If it is unset, every authenticated call returns 401 "Token validation failed" (*Inferred*). |
| G-5 | Environment variables override YAML settings. | `AGENTS.md` | [`config/config.py`](../../payment_service/config/config.py) only reads the YAML. No environment variable overrides anything. |
| G-6 | Development and production have separate configurations. | `AGENTS.md` | There is one `config.yml`. Its CORS list mixes localhost and a dev host. |
| G-7 | The schema is managed with Alembic migrations (`python db/migrate.py upgrade`). | `AGENTS.md`; `README.md` ("Database models & migrations") | `db/migrate.py` and any Alembic config do not exist. Only `create_all` exists, and it never alters existing tables. |
| G-8 | Payment operations run with transaction isolation. | `AGENTS.md` | Create commits the payment row, calls the gateway, then commits again. Refund does the same. A crash between the two leaves a partial record. |
| G-9 | Errors use a consistent response format that includes correlation IDs. | `AGENTS.md` | There are three shapes: `{"detail": ...}` (FastAPI `HTTPException`, used by every endpoint), `{"error": {"code", "message"}}` (`AppException`, which nothing raises), and `{"error": {"code": "PAYMENT_GATEWAY_ERROR", ...}}` (`GatewayError`). No body includes the correlation ID; only the response header does. |
| G-10 | Webhooks "process payment status updates automatically" for both gateways. | `README.md` | Razorpay failure events (and any type other than `payment.captured`) are recorded and ignored, so a failed Razorpay payment stays `PENDING`. |
| G-11 | Logging is structured and every request's log lines carry its correlation ID. | `AGENTS.md`; `README.md` ("All requests include correlation IDs") | `add_correlation_id_filter` in [`core/logging.py`](../../payment_service/core/logging.py) is never called, and the `json` formatter is defined but unused. Log lines are plain text with no correlation ID. |
| G-12 | The webhook event log is an audit trail. | `AGENTS.md` | A Razorpay webhook with no payment entity id is not recorded at all. Later events for the same Razorpay payment are dropped. `processed_at` and `processing_attempts` are never set. |
| G-13 | Pre-commit hooks keep formatting consistent, using Black and isort. | `AGENTS.md`; `README.md` | The hooks run only where a developer has installed them. CI runs no lint. Black is not a hook (ruff and isort are), and `ty` runs with `--exit-zero`, so it never blocks a commit. |
| G-14 | Input is validated **and sanitized** by Pydantic. | `AGENTS.md` | The `status` and `gateway` list filters are free strings, and `payment_metadata` is an arbitrary dict stored as-is. Nothing sanitizes input. |
| G-15 | The `.env` file and other secrets stay out of the image build context. | `.dockerignore` ("Secrets" section: `.env`, `secrets`) | *Inferred:* the pattern `.env` matches only the context root. CI writes the secrets to `payment_service/.env`, and `COPY payment_service/ ./` then puts it in the image. The run step passes no `--env-file`, so the container seems to rely on the copy in the image. |
| G-16 | Celery with Redis is deprecated and not used. | `AGENTS.md` | Not used in code, but `celery` and `redis` are still runtime dependencies in `pyproject.toml`, and `pytest.ini` declares a `requires_redis` marker. |

## Code conventions

No convention is enforced in CI. Local pre-commit hooks: trailing whitespace, end-of-file newline, YAML and TOML checks, `debug-statements`, `ruff --fix --ignore E402`, `isort --profile black`, and `ty` (which never fails). See [`.pre-commit-config.yaml`](../../.pre-commit-config.yaml). The many `print()` calls in `services/payment.py` and `app/main.py` show that no rule against them is applied.
