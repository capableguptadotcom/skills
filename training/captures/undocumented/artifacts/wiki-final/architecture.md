# Architecture

> **Status: Observed from code, not accepted.** Revision `d640704`. Claims are Observed unless marked Inferred or Unknown. See the [index](README.md).

## Actors and external services

| Actor / service | Talks to the service through | Trust |
|---|---|---|
| Client app (a frontend; CORS origins include `localhost:3000`, `localhost:5173` and a `dev-client` host) | `/api/v1/payments*` with a Bearer JWT | Authenticated by JWT signature only |
| Token issuer | Nothing in this repo. It shares `SECRET_KEY` | The team's separate auth service (The engineer, 2026-11-29). Whether its tokens always carry `exp` is *Unknown* |
| Stripe | Outbound SDK calls; inbound `POST /api/v1/webhooks/stripe` | Inbound checked with `STRIPE_WEBHOOK_SECRET` |
| Razorpay | Outbound SDK calls; inbound `POST /api/v1/webhooks/razorpay` | Inbound checked with `RAZORPAY_WEBHOOK_SECRET` |
| Database | SQLAlchemy engine from `DATABASE_URL` | Holds the authoritative payment state |
| PostHog | Not called. All analytics calls are commented out | — |

## Components

| Component | Source | Owns | Calls |
|---|---|---|---|
| App factory | [`app/main.py`](../../payment_service/app/main.py) | Loads `.env`, sets up logging, middleware, exception handlers, routers, `GET /` | Routers, `core.logging`, `config` |
| Payments API | [`app/api/v1/payments.py`](../../payment_service/app/api/v1/payments.py) | Create (Stripe or Razorpay), get, list, refund endpoints; ownership checks | `PaymentService`, `deps`, `security` |
| Webhooks API | [`app/api/v1/webhooks.py`](../../payment_service/app/api/v1/webhooks.py) | Receives gateway callbacks, reads the raw body and signature header | `PaymentService` |
| Health API | [`app/api/v1/health.py`](../../payment_service/app/api/v1/health.py) | `/health`, `/health/detailed` (live DB, Stripe and Razorpay calls) | DB, Stripe, Razorpay |
| Dependencies | [`app/api/deps.py`](../../payment_service/app/api/deps.py) | One DB session per request (`get_db`); `idempotency_key_dependency` | DB |
| Auth | [`core/security.py`](../../payment_service/core/security.py) | JWT decoding (`decode_jwt_token`), `get_current_user`, the `User` type (just `id`) | `python-jose` |
| Payment service | [`services/payment.py`](../../payment_service/services/payment.py) | **All payment state changes**: create, webhook transitions, refunds; webhook signature checks | Stripe SDK, Razorpay SDK, DB |
| Models | [`db/models.py`](../../payment_service/db/models.py) | Table definitions | — |
| DB setup | [`db/base.py`](../../payment_service/db/base.py), [`db/create_tables.py`](../../payment_service/db/create_tables.py) | Engine and session; fails at import if `DATABASE_URL` is unset; `create_all` | — |
| Schemas | [`schemas/payment.py`](../../payment_service/schemas/payment.py) | Request and response validation | — |
| Config | [`config/config.py`](../../payment_service/config/config.py), [`config.yml`](../../payment_service/config/config.yml) | YAML values: `app.debug`, `app.log_level`, `cors.origins` (the `jwt` section is never read) | — |
| Logging | [`core/logging.py`](../../payment_service/core/logging.py) | Console and rotating files under `logs/`; the correlation-ID context variable | — |
| Errors | [`core/exceptions.py`](../../payment_service/core/exceptions.py) | `GatewayError` (HTTP 402 handler in `main.py`), the `AppException` family | — |
| Analytics | [`services/analytics.py`](../../payment_service/services/analytics.py) | PostHog wrapper. Never instantiated | — |
| Empty modules | [`app/api/errors.py`](../../payment_service/app/api/errors.py), [`app/api/middleware.py`](../../payment_service/app/api/middleware.py) | Nothing | — |

Gateway clients are module-level globals in `services/payment.py`, configured from environment variables at import time.

## Request pipeline

Middleware registered in `main.py`: `CORSMiddleware`, then `add_correlation_id_middleware`, then `log_requests`. *Inferred* (from how Starlette stacks middleware; not run): each registration wraps the earlier ones, so a request passes through `log_requests` first and `CORSMiddleware` last. The code comment "Add CORS middleware FIRST" and the order in `AGENTS.md` suggest the opposite was intended.

The correlation ID comes from the `X-Correlation-ID` request header, or a new UUID. It is stored in a context variable and echoed in the response header. It is not added to log lines; see gap [G-11](invariants.md#gaps-documented-rules-nothing-enforces).

## State ownership

The database is the only store. `PaymentService` is the only writer of `payments`, `transactions`, `refunds` and `webhook_events`. `deps.idempotency_key_dependency` is the only writer of `idempotency_keys`. Nothing writes `payment_methods`. Background work is absent: webhooks are handled synchronously in the request. `AGENTS.md` says Celery with Redis is "deprecated -- not using redis, directly using postgres", and the webhook docstrings say "No Redis/Celery dependency required". `celery` and `redis` are still listed in [`pyproject.toml`](../../payment_service/pyproject.toml).

## Build and deployment

- **Image:** [`Dockerfile`](../../Dockerfile). Base `uv:python3.12-alpine`, `uv sync --frozen`, runs as `appuser` (uid 1000), gunicorn with 2 Uvicorn workers on port 8002. The healthcheck requests `/docs`, not `/api/v1/health`.
- **CI/CD:** [`.github/workflows/docker-build.yml`](../../.github/workflows/docker-build.yml). On push to `develop` it runs on a self-hosted Linux ARM64 runner, appends the `DEV_SECRETS` secret to `payment_service/.env`, builds the image, and replaces the running container. It runs no tests, lint or migrations.
- **Local:** [`run.sh`](../../payment_service/run.sh) copies `.env` to `../keys.sh`, sources it, and starts `uvicorn --reload` on port 8002.
- **Schema:** `python db/create_tables.py` (`Base.metadata.create_all`) is the only schema tool in the repo. Past changes were applied by hand; Alembic is the rule from now on but is not set up ([G-7](invariants.md#gaps-documented-rules-nothing-enforces)).
- **Code quality:** [`.pre-commit-config.yaml`](../../.pre-commit-config.yaml) runs generic hooks, `ruff --fix`, `isort --profile black`, and `ty check --exit-zero`. `ty` never fails. Black is a dependency but is not a hook.

## Configuration inputs

Environment (from `.env`, loaded without overriding variables that are already set): `DATABASE_URL` (required at import), `SECRET_KEY`, `STRIPE_API_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET`, `RAZORPAY_KEY_ID`, `RAZORPAY_KEY_SECRET`, `RAZORPAY_WEBHOOK_SECRET`, `POSTHOG_API_KEY`, `POSTHOG_HOST`. YAML: [`config.yml`](../../payment_service/config/config.yml). If the YAML fails to load, `cfg` is `{}`, and `main.py` then fails with `KeyError` on `config["app"]` (*Inferred*).
