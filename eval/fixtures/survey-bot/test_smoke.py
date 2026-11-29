import unittest

import report
import survey
import topics


class SmokeTest(unittest.TestCase):
    def test_modules_import(self):
        self.assertTrue(survey and topics and report)

    def test_start(self):
        s = survey.start(["What did you use today?"])
        self.assertEqual(survey.current_question(s), "What did you use today?")


if __name__ == "__main__":
    unittest.main()
