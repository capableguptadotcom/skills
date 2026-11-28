"""Reminders for the morning email run."""

from loans import is_overdue


def overdue_notices(loans, members, today):
    """One line per overdue loan: who has it and when it was due."""
    lines = []
    for loan in loans:
        if is_overdue(loan, today):
            name = members[loan["member"]]["name"]
            lines.append(f"{name}: {loan['item']} was due {loan['due'].isoformat()}")
    return lines
