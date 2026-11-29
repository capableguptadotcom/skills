# Design: payment lifecycle

> **Status: Observed from code, not accepted.** Revision `d640704`. Claims are Observed unless marked Inferred or Unknown. See the [index](../README.md). Nothing on this page was run; it was traced by reading the code.

One payment, from the create call through a gateway webhook to a refund. File references are under [`payment_service/`](../../../payment_service/).

## 1. Create

`POST /api/v1/payments/stripe/create-intent` or `POST /api/v1/payments/razorpay/create-order` ([`app/api/v1/payments.py`](../../../payment_service/app/api/v1/payments.py)).

**Input:** a `Bearer` JWT, an `Idempotency-Key` header, and a JSON body `PaymentIntentCreateRequest` (`amount` > 0, a 3-character `currency`, optional `payment_metadata`; any `user_id` in the body is overwritten) from [`schemas/payment.py`](../../../payment_service/schemas/payment.py).

**Checks, in order:**

1. `get_current_user` ([`core/security.py`](../../../payment_service/core/security.py)) decodes the token with `SECRET_KEY` and HS256 and requires a `user_id` claim. Any failure returns 401.
2. `idempotency_key_dependency` ([`app/api/deps.py`](../../../payment_service/app/api/deps.py)). A missing header returns 422 (FastAPI validation); an empty one returns 400. If the key already exists for this user, it returns 409. Otherwise it **inserts and commits** the key. If another user already holds the key, the primary-key collision raises `IntegrityError`, which also returns 409.
3. Body validation (422). *Inferred:* FastAPI resolves dependencies before it reports body errors, so a request with a bad body can still use up its idempotency key.

**State changes** (`PaymentService._create_stripe_intent` / `_create_razorpay_order` in [`services/payment.py`](../../../payment_service/services/payment.py)):

1. Insert a `Payment` with `status=PENDING`, the gateway name, and the lowercased currency, then **commit**.
2. Call the gateway: `stripe.PaymentIntent.create(amount, currency, metadata.internal_payment_id)`, or `razorpay_client.order.create(amount, CURRENCY, receipt=payment.id)`.
3. On success, store `payment_intent_id` or `order_id` and commit.

**Output:** Stripe returns `{payment_id, gateway, client_secret}`. Razorpay returns `{payment_id, gateway, order_id, razorpay_key_id, amount, currency}`.

**Failures:**

- If the gateway call raises, the payment becomes `FAILED` (committed), and a `GatewayError` becomes HTTP 402 with `error.code = PAYMENT_GATEWAY_ERROR` ([`app/main.py`](../../../payment_service/app/main.py) `gateway_exception_handler`).
- If the process dies between steps 1 and 3, a `PENDING` payment is left with no gateway reference. No code finds or cleans these up. *Inferred.*
- A retry with the same idempotency key always gets 409. The original response is not stored or replayed, so a client whose first call timed out cannot learn its `payment_id` or `client_secret` through a retry.
- Stripe only: `print("Stripe Payment Intent created:", intent)` writes the whole intent, including `client_secret`, to stdout.

## 2. Client completes payment

This happens outside the service, using `client_secret` (Stripe) or `order_id` with `razorpay_key_id` (Razorpay). *Unknown* beyond that.

## 3. Webhook

### Webhook: Stripe

`POST /api/v1/webhooks/stripe` with a `Stripe-Signature` header ([`app/api/v1/webhooks.py`](../../../payment_service/app/api/v1/webhooks.py) → `PaymentService.handle_stripe_webhook`).

1. `verify_stripe_webhook_signature` calls `stripe.Webhook.construct_event` with `STRIPE_WEBHOOK_SECRET`. A bad payload or signature raises `GatewayError`, which returns 402. *Inferred:* if the secret is unset, the SDK raises some other error, which returns 500.
2. Deduplicate on `(gateway="stripe", event_id)`. A duplicate returns `{"status": "already processed"}` with 200.
3. Insert a `WebhookEvent`.
4. For `payment_intent.succeeded`: find the payment by `payment_intent_id`. If it is `PENDING`, set it to `SUCCEEDED` and insert a `CHARGE` transaction with `amount_received` and `latest_charge`.
5. For `payment_intent.payment_failed`: find the payment. If it is `PENDING`, set it to `FAILED`.
6. Mark the event processed, commit once, and return `{"status": "success"}`.

### Webhook: Razorpay

`POST /api/v1/webhooks/razorpay` with an `X-Razorpay-Signature` header → `PaymentService.handle_razorpay_webhook`.

1. The endpoint parses the body as JSON before checking the signature (`request.json()`). Malformed JSON fails here. *Inferred:* the result is a 500, before any signature check.
2. `verify_razorpay_webhook_signature`: if `RAZORPAY_WEBHOOK_SECRET` is unset, it returns 402 `config_error`; a bad signature returns 402.
3. The `event_id` is `payload.payment.entity.id`. If it is missing, the response is 200 `{"status": "error"}` and nothing is recorded.
4. Deduplicate on `(gateway="razorpay", event_id)`.
5. For `payment.captured`: if there is no `order_id`, record the event and return 200 `{"status":"error"}`. Otherwise find the payment by `order_id`; if it is `PENDING`, set it to `SUCCEEDED` and insert a `CHARGE` transaction with status `"captured"`.
6. Every other event type, including any failure event, is recorded and marked processed without changing the payment.

**Concurrency** (*Inferred*): two deliveries of the same event at the same time can both pass the deduplication query. The second insert then breaks the unique `event_id` constraint and gets a 500. The gateway's retry is then deduplicated.

## 4. Refund

`POST /api/v1/payments/{payment_id}/refund` with a JWT and an optional body `{amount, reason}`. There is no idempotency key.

1. Load the payment by id **and** `user_id`. Not found returns 404.
2. Payment `status` must be `"succeeded"`, or the response is 400.
3. `PaymentService.create_refund`: the amount defaults to the full payment amount. An amount above the payment's amount raises `GatewayError`, which returns **402**, not 400. The check compares against this one refund only, not the sum of earlier refunds.
4. Insert a `Refund` with `status="pending"` and commit.
5. For Stripe: `stripe.Refund.create(payment_intent, amount, reason or "requested_by_customer")`. *Inferred:* Stripe accepts only a fixed set of `reason` values, so free text may be rejected.
6. For Razorpay: fetch the order's payments, refund `items[0]` (the first one listed), and pass the reason in `notes`.
7. Copy the gateway's refund id and status, and commit. Any exception sets the refund to `"failed"` and re-raises.

The payment's status does not change, and no `REFUND` transaction is written.

## Edge cases not examined

Partial captures, currency mismatches between our row and the gateway's, Razorpay orders with several payment attempts (refund uses `items[0]`), SQLite behavior with the PostgreSQL `UUID` column type, and whether the Stripe `event.data` object serializes into a JSON column.
