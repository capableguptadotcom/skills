import unittest
from datetime import date, timedelta

from holds import place_hold
from loans import GRACE_DAYS, checkout, is_overdue, renew

ANN = {"id": "M1", "name": "Ann"}
BO = {"id": "M2", "name": "Bo"}
ATLAS = {"id": "I1", "title": "World Atlas"}
START = date(2026, 5, 1)


class OverdueTest(unittest.TestCase):
    def setUp(self):
        self.loan = checkout(ANN, ATLAS, START)

    def test_due_after_loan_period(self):
        self.assertEqual(self.loan["due"], date(2026, 5, 22))

    def test_not_overdue_on_due_date(self):
        self.assertFalse(is_overdue(self.loan, self.loan["due"]))

    def test_not_overdue_during_grace_period(self):
        self.assertFalse(is_overdue(self.loan, self.loan["due"] + timedelta(days=GRACE_DAYS)))

    def test_overdue_after_grace_period(self):
        self.assertTrue(is_overdue(self.loan, self.loan["due"] + timedelta(days=GRACE_DAYS + 1)))

    def test_returned_loan_is_never_overdue(self):
        self.loan["returned"] = self.loan["due"]
        self.assertFalse(is_overdue(self.loan, self.loan["due"] + timedelta(days=30)))


class RenewTest(unittest.TestCase):
    def setUp(self):
        self.loan = checkout(ANN, ATLAS, START)
        self.holds = []

    def test_renewal_moves_due_date(self):
        renew(self.loan, self.holds, START)
        self.assertEqual(self.loan["due"], date(2026, 6, 5))

    def test_refused_while_hold_waits(self):
        place_hold(self.holds, BO, ATLAS, START)
        with self.assertRaises(ValueError):
            renew(self.loan, self.holds, START)

    def test_allowed_during_grace_period(self):
        renew(self.loan, self.holds, self.loan["due"] + timedelta(days=1))
        self.assertEqual(self.loan["renewals"], 1)

    def test_refused_when_overdue(self):
        with self.assertRaises(ValueError):
            renew(self.loan, self.holds, self.loan["due"] + timedelta(days=GRACE_DAYS + 1))

    def test_renewal_limit(self):
        renew(self.loan, self.holds, START)
        renew(self.loan, self.holds, START)
        with self.assertRaises(ValueError):
            renew(self.loan, self.holds, START)


if __name__ == "__main__":
    unittest.main()
