# 0002. Reject a JWT that has no `exp` claim

| Field | Value |
|---|---|
| Status | Accepted |
| Date | 2026-11-29 (the date The engineer gave the decision in a wiki review) |
| Scope | Authentication on every `/api/v1/payments*` endpoint ([`core/security.py`](../../../payment_service/core/security.py)) |
| Authority | The engineer, 2026-11-29 |

## Choice

The service rejects any bearer token that has no `exp` claim with 401, even when its signature is valid.

## Context and reason

- Tokens are issued by the team's separate auth service (The engineer, 2026-11-29). This service only checks them.
- `decode_jwt_token` calls `jwt.decode(token, SECRET_KEY, algorithms=["HS256"])` ([`core/security.py:54`](../../../payment_service/core/security.py)) without requiring `exp`. `python-jose` checks `exp` only when a token has one (*Inferred* from the library's behavior, not run), so a signed token with no `exp` is valid forever.
- The engineer did not know whether the auth service always sets `exp`.
- The review pointed out that such a token never expires, and The engineer then made this decision. The engineer stated no reason of their own, so the reason is otherwise *Unknown*.

## Alternatives

None recorded.

## Consequences

- If the auth service ever issues tokens with no `exp`, those callers get 401 once this is enforced (*Inferred*). Check the auth service's tokens before deploying the fix.
- Token lifetime stays the auth service's choice. The `jwt.access_token_expire_minutes` setting in [`config.yml`](../../../payment_service/config/config.yml) is still unread ([G-3](../invariants.md#gaps-documented-rules-nothing-enforces)).

## Links

- Gap: [G-17](../invariants.md#gaps-documented-rules-nothing-enforces); related: [G-3](../invariants.md#gaps-documented-rules-nothing-enforces), [INV-1](../invariants.md#rules-the-code-enforces)
- Planned fix: [F-2](../plans.md#f-2-reject-tokens-without-exp)
- Open question: whether the auth service always sets `exp`, and with what lifetime ([index](../README.md#open-questions))
