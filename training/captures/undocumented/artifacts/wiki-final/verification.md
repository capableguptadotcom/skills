# Verification and risk

> **Status: Observed from code, not accepted.** Revision `d640704`. Claims are Observed unless marked Inferred or Unknown. See the [index](README.md).

## What is proven

**Nothing is proven by tests.** [`pytest.ini`](../../payment_service/pytest.ini) sets `testpaths = tests` and declares markers (`unit`, `integration`, `slow`, `requires_db`, `requires_redis`), but no `tests/` directory is tracked, and [`.gitignore`](../../.gitignore) lists `tests`. Any tests that exist live only on someone's machine (*Unknown*). [`.dockerignore`](../../.dockerignore) also excludes `tests`.

For writing this wiki, nothing was run: no server, test, Docker build, gateway call or database. Every rule on [the invariants page](invariants.md) was checked by reading the code only.

| Claim | Evidence | Read or run |
|---|---|---|
| INV-1 to INV-11 | Code at the cited functions | Read |
| Payment lifecycle | [Design trace](designs/payment-lifecycle.md) | Read |
| Middleware order | Starlette's stacking behavior (*Inferred*) | Neither |
| Library behaviors (`jose` with no `exp`, Stripe with a `None` secret, FastAPI dependency order) | General knowledge of the libraries, not checked against the locked versions in `uv.lock` | Neither |
| Docker image builds and starts | — | Not tested |
| SQLite works for development, as the README says | The models use `sqlalchemy.dialects.postgresql.UUID` | Not tested; *Unknown* |

CI ([`.github/workflows/docker-build.yml`](../../.github/workflows/docker-build.yml)) builds and deploys without running tests or lint. The only runtime check is the Docker `HEALTHCHECK` against `/docs`, which shows the process is serving HTTP and says nothing about the database or the gateways.

## Risks at trust boundaries

| Boundary | Who acts | What can fail | Control in code | Uncertain |
|---|---|---|---|---|
| Client → payments API | Holder of a JWT | Forged or replayed tokens | HS256 signature (INV-1) | The issuer and token lifetime are *Unknown*. A token without `exp` never expires (G-3). |
| Client → create | Authenticated user | Duplicate charges on retry | Idempotency key (INV-3) | A retry cannot recover the first response, so the client may abandon the payment or create a new one with a new key. |
| Client → refund | Authenticated user | A double refund on retry; cumulative refunds above the amount | Per-refund cap (INV-8) | No idempotency key and no cumulative check. Whether the gateway rejects the excess is *Unknown* from this repo. |
| Gateway → webhooks | Anyone on the network | Forged status updates | Signature check (INV-4) | The Razorpay body is parsed before the check. Razorpay deduplicates on the payment id (INV-5). |
| Anyone → `/api/v1/health/detailed` | Unauthenticated | It makes live Stripe and Razorpay API calls on every request, and returns raw exception text, including database error messages | None | Someone could use it to burn gateway rate limits, and the error text could leak internals (*Inferred*). |
| Service → logs and stdout | Operators | Secrets in logs: `print()` of the full Stripe intent (including `client_secret`), full webhook payloads, and Razorpay orders | None | Where stdout goes in deployment is *Unknown*. |
| CI → image | Repository pushers on `develop` | Secrets baked into the image layer (G-15) | None | *Inferred*, not verified with a build. |
| Developer machine | `run.sh` | It copies `.env` to `../keys.sh`, outside the repo | `keys.sh` is listed in `.gitignore` | — |

## Not examined

Load and concurrency behavior, the database pool settings (the defaults from `create_engine`), gateway API version pinning, behavior at currency precision boundaries, and the contents of `uv.lock`.
