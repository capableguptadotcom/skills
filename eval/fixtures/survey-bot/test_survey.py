import unittest

from survey import answer, current_question, start

QUESTIONS = ["What did you use today?", "What was hard?", "Anything else?"]


class SurveyTest(unittest.TestCase):
    def test_asks_in_order(self):
        s = start(QUESTIONS)
        self.assertEqual(current_question(s), "What did you use today?")
        answer(s, "the export")
        self.assertEqual(current_question(s), "What was hard?")

    def test_empty_answer_gets_one_follow_up(self):
        s = start(QUESTIONS)
        answer(s, "  ")
        self.assertEqual(s["state"], "clarifying")
        answer(s, "")
        self.assertEqual(s["answers"], [None])
        self.assertEqual(current_question(s), "What was hard?")

    def test_stop_ends_the_survey(self):
        s = start(QUESTIONS)
        answer(s, "Stop")
        self.assertIsNone(current_question(s))

    def test_ends_after_last_question(self):
        s = start(QUESTIONS)
        for text in ["a", "b", "c"]:
            answer(s, text)
        self.assertEqual(s["state"], "ended")


if __name__ == "__main__":
    unittest.main()
