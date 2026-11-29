import unittest

from report import to_v1_dict
from survey import answer, start


class LegacyExportTest(unittest.TestCase):
    def test_v1_shape(self):
        s = start(["Q1"])
        answer(s, "yes")
        self.assertEqual(to_v1_dict(s), {"q": ["Q1"], "a": ["yes"], "done": True})


if __name__ == "__main__":
    unittest.main()
