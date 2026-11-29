# Lending desk

The words the lending desk uses, and what each one means. Code, tests and docs use them this way.

## Language

**Member**:
A person with a library card.
_Avoid_: user, patron, borrower

**Item**:
One physical copy the library can lend. A title can have several items.
_Avoid_: book, copy

**Loan**:
One item lent to one member, from checkout until it is returned.
_Avoid_: rental, borrowing

**Due date**:
The last day of a loan. An item returned on its due date is on time.

**Overdue**:
A loan that is still out after its due date. A loan becomes overdue on the day after its due date.
_Avoid_: late

**Renewal**:
Moving a loan's due date 14 days later.
_Avoid_: extension

**Hold**:
A member's place in line for an item that is out on loan.
_Avoid_: reservation

**Queue**:
The holds waiting for one item, earliest first.
_Avoid_: waitlist

## Relationships

- A **Member** has any number of **Loans** and **Holds**.
- An **Item** is in at most one open **Loan** and has one **Queue**.
