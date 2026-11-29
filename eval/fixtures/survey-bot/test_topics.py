import unittest

from topics import match_topics

KEYWORDS = {"export": ["export", "csv"], "speed": ["slow", "lag"]}


class TopicsTest(unittest.TestCase):
    def test_matches_in_keyword_order(self):
        self.assertEqual(match_topics(["it was slow", "CSV export broke"], KEYWORDS), ["export", "speed"])

    def test_skipped_answers_are_ignored(self):
        self.assertEqual(match_topics([None, "fine"], KEYWORDS), [])


if __name__ == "__main__":
    unittest.main()
