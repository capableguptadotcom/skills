# 1. No renewal while a hold waits

Status: Accepted
Date: 2026-03-02

## Context

Members waiting on holds named the wait as their main complaint. A popular item was often renewed twice before the next member in its queue got it, so a hold could wait 49 days behind one loan.

## Decision

A loan cannot be renewed while any hold is waiting for its item, however many times it has been renewed so far. The member returns the item by its due date and it goes to the next hold.

## Options considered

- Allow one renewal even while a hold waits. Rejected: it adds 14 days to the wait on every popular item, which is the wait this decision exists to cut.
- Shorter renewals (7 days) while a hold waits. Rejected: two rules for one action confused members and staff.

## Consequences

A member cannot keep a popular item past its due date. Staff suggest placing a new hold after returning it.
