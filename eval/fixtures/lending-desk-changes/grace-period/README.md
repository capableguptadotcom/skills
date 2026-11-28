# lending-desk

Loans and holds for a small lending library.

- `loans.checkout(member, item, today)` lends an item for 21 days.
- `loans.is_overdue(loan, today)` says whether a loan is overdue. Members get a two-day grace period after the due date before a loan counts as overdue.
- `loans.renew(loan, holds, today)` extends a loan by 14 days, at most twice.
- `holds.place_hold(holds, member, item, placed_at)` adds a member's hold on an item.
- `holds.next_hold(holds, item_id)` picks who gets an item when it comes back.
- `notices.overdue_notices(loans, members, today)` lists the reminders for the morning email run.

Run the tests with `python -m unittest`.
