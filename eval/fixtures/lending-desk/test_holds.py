import unittest
from datetime import date

from holds import holds_for, next_hold, place_hold

ANN = {"id": "M1", "name": "Ann"}
BO = {"id": "M2", "name": "Bo"}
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


if __name__ == "__main__":
    unittest.main()
