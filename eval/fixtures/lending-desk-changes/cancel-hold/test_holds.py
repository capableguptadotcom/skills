import unittest
from datetime import date

from holds import cancel_hold, holds_for, next_hold, place_hold
from loans import checkout, renew

ANN = {"id": "M1", "name": "Ann"}
BO = {"id": "M2", "name": "Bo"}
CY = {"id": "M3", "name": "Cy"}
ATLAS = {"id": "I1", "title": "World Atlas"}
MAP = {"id": "I2", "title": "City Map"}


class HoldsTest(unittest.TestCase):
    def setUp(self):
        self.holds = []

    def test_queue_is_earliest_first(self):
        place_hold(self.holds, BO, ATLAS, date(2026, 5, 3))
        place_hold(self.holds, ANN, ATLAS, date(2026, 5, 2))
        self.assertEqual([h["member"] for h in holds_for(self.holds, "I1")], ["M1", "M2"])

    def test_next_hold_is_head_of_queue(self):
        place_hold(self.holds, ANN, ATLAS, date(2026, 5, 2))
        place_hold(self.holds, BO, MAP, date(2026, 5, 1))
        self.assertEqual(next_hold(self.holds, "I1")["member"], "M1")
        self.assertIsNone(next_hold([], "I1"))

    def test_one_hold_per_member_and_item(self):
        place_hold(self.holds, ANN, ATLAS, date(2026, 5, 2))
        with self.assertRaises(ValueError):
            place_hold(self.holds, ANN, ATLAS, date(2026, 5, 4))


class CancelHoldTest(unittest.TestCase):
    def setUp(self):
        self.holds = []
        place_hold(self.holds, ANN, ATLAS, date(2026, 5, 2))
        place_hold(self.holds, BO, ATLAS, date(2026, 5, 3))
        self.loan = checkout(CY, ATLAS, date(2026, 5, 1))

    def test_cancel_removes_only_that_hold(self):
        cancel_hold(self.holds, ANN, ATLAS)
        self.assertEqual([h["member"] for h in holds_for(self.holds, "I1")], ["M2"])

    def test_cancel_without_a_hold_raises(self):
        with self.assertRaises(ValueError):
            cancel_hold(self.holds, ANN, MAP)

    def test_renewal_still_refused_while_another_hold_waits(self):
        cancel_hold(self.holds, ANN, ATLAS)
        with self.assertRaises(ValueError):
            renew(self.loan, self.holds, date(2026, 5, 10))

    def test_renewal_allowed_once_the_queue_is_empty(self):
        cancel_hold(self.holds, ANN, ATLAS)
        cancel_hold(self.holds, BO, ATLAS)
        renew(self.loan, self.holds, date(2026, 5, 10))
        self.assertEqual(self.loan["renewals"], 1)


if __name__ == "__main__":
    unittest.main()
