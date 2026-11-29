# Domain

> **Status: Observed from code, not accepted.** Revision `d640704`. Claims are Observed unless marked Inferred or Unknown. See the [index](README.md). Table definitions are in [`db/models.py`](../../payment_service/db/models.py); this page explains them and does not copy them.

## Terms

| Term | Meaning in this code | Identity |
|---|---|---|
| **User** | The `user_id` claim of a valid JWT. The service has no user table. | `user_id` string |
| **Gateway** | `"stripe"` or `"razorpay"`, chosen by which create endpoint the caller uses, not by currency. The business rule (Stripe = USD, Razorpay = INR) is not enforced; see [G-1](invariants.md#gaps-documented-rules-nothing-enforces). | String on each row |
| **Payment** | One attempt to collect `amount` (an integer in the smallest currency unit) in `currency` (3 characters, stored lowercase) for a user through one gateway. | UUID `id`; gateway reference `payment_intent_id` (Stripe) or `order_id` (Razorpay), each unique |
| **Transaction** | A record of a successful charge, written when a success webhook arrives. Only `CHARGE` is ever written; `REFUND` exists in the enum but nothing writes it. | UUID |
| **Refund** | A request to return part or all of a payment's amount through its gateway. | UUID; `gateway_refund_id` |
| **Webhook event** | A gateway callback, recorded for deduplication and audit. | `event_id`, unique across **all** gateways (column-level unique) |
| **Idempotency key** | The client's `Idempotency-Key` header on a payment create. | `key` is the primary key, unique across **all** users |
| **Payment method** | A table for saved methods (`AGENTS.md`: "future use"). Nothing reads or writes it. | UUID |

### Ambiguous vocabulary

- **"Event ID" for Razorpay** is the *payment entity* id (`payload.payment.entity.id`), not Razorpay's event id. Two different events about the same Razorpay payment share one `event_id`, and the second is dropped as "already processed". See [the lifecycle design](designs/payment-lifecycle.md#webhook-razorpay).
- **"succeeded"** for a payment means a success webhook arrived. A Razorpay transaction's `status` is `"captured"`; a Stripe transaction's is `"succeeded"`.
- **`PaymentStatus`** is defined twice, in `db/models.py` and in `schemas/payment.py`, with the same values. Nothing keeps the two in step.

## Payment states

```text
            create endpoint
                  │
                  ▼
             ┌─────────┐  gateway create call raises   ┌────────┐
             │ PENDING │ ─────────────────────────────▶│ FAILED │
             └─────────┘                               └────────┘
              │      │  Stripe payment_intent.payment_failed   ▲
              │      └─────────────────────────────────────────┘
              │ Stripe payment_intent.succeeded
              │ Razorpay payment.captured
              ▼
         ┌───────────┐
         │ SUCCEEDED │  ── refunds may be created (status unchanged)
         └───────────┘
```

- Transitions happen only from `PENDING` ([`services/payment.py`](../../payment_service/services/payment.py), `handle_stripe_webhook` and `handle_razorpay_webhook`). A late or out-of-order webhook for a payment that is already final is recorded and has no effect.
- No transition handles Razorpay failure events, and no state exists for "refunded". A fully refunded payment stays `SUCCEEDED`.

## Refund states

`status` is a free string. The service writes `"pending"` on creation and `"failed"` on any exception. On success it copies the gateway's own status (Stripe: for example `succeeded` or `pending`; Razorpay: for example `processed`; the exact values are *Unknown* from this repo). No webhook updates a refund afterwards, and `processed_at` is never set.

## Webhook event fields

`processed` is set to `True` for every event that gets past deduplication, including events with no matching payment and event types the code ignores. `processing_attempts` and `processed_at` are never written.
