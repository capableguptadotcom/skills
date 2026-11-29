"""Loans: checkout, the overdue rule and renewal."""

from datetime import timedelta

from holds import holds_for

LOAN_DAYS = 21
RENEWAL_DAYS = 14
MAX_RENEWALS = 2


def checkout(member, item, today):
    """Lend `item` to `member` from `today` and return the new loan."""
    return {"member": member["id"], "item": item["id"], "due": today + timedelta(days=LOAN_DAYS),
            "renewals": 0, "returned": None}


def is_overdue(loan, today):
    """True when the loan is still out after its due date."""
    return loan["returned"] is None and today > loan["due"]


def renew(loan, holds, today):
    """Move the due date RENEWAL_DAYS later. The first renewal is allowed even while a hold is
    waiting for the item, so a member is not cut off mid-loan; later renewals are refused while
    one is. Also refused when the loan is overdue, or after MAX_RENEWALS renewals."""
    if loan["renewals"] >= 1 and holds_for(holds, loan["item"]):
        raise ValueError("cannot renew again: a member is waiting for this item")
    if is_overdue(loan, today):
        raise ValueError("cannot renew an overdue loan")
    if loan["renewals"] >= MAX_RENEWALS:
        raise ValueError("renewal limit reached")
    loan["due"] += timedelta(days=RENEWAL_DAYS)
    loan["renewals"] += 1
    return loan
