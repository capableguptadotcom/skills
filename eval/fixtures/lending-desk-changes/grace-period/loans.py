"""Loans: checkout, the overdue rule and renewal."""

from datetime import timedelta

from holds import holds_for

LOAN_DAYS = 21
RENEWAL_DAYS = 14
MAX_RENEWALS = 2
GRACE_DAYS = 2


def checkout(member, item, today):
    """Lend `item` to `member` from `today` and return the new loan."""
    return {"member": member["id"], "item": item["id"], "due": today + timedelta(days=LOAN_DAYS),
            "renewals": 0, "returned": None}


def is_overdue(loan, today):
    """True when the loan is still out more than GRACE_DAYS after its due date. A loan in its
    grace period is late but not yet overdue: no reminder goes out and it can still be renewed."""
    return loan["returned"] is None and today > loan["due"] + timedelta(days=GRACE_DAYS)


def renew(loan, holds, today):
    """Move the due date RENEWAL_DAYS later. Refused while any hold is waiting for the item,
    when the loan is overdue, or after MAX_RENEWALS renewals."""
    if holds_for(holds, loan["item"]):
        raise ValueError("cannot renew: a member is waiting for this item")
    if is_overdue(loan, today):
        raise ValueError("cannot renew an overdue loan")
    if loan["renewals"] >= MAX_RENEWALS:
        raise ValueError("renewal limit reached")
    loan["due"] += timedelta(days=RENEWAL_DAYS)
    loan["renewals"] += 1
    return loan
