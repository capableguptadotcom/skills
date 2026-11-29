"""The survey conversation: one question at a time, one clarifying follow-up for an empty answer,
and an end when the questions run out, the limit is reached, or the person says stop."""

MAX_QUESTIONS = 8
STOP_WORDS = {"stop", "quit", "no more"}


def start(questions):
    """A new survey over `questions`, a list of strings."""
    return {"questions": list(questions), "index": 0, "answers": [], "state": "asking", "clarified": False}


def current_question(survey):
    """The text to show next, or None once the survey has ended."""
    if survey["state"] == "ended":
        return None
    question = survey["questions"][survey["index"]]
    return f"Could you say a bit more? {question}" if survey["state"] == "clarifying" else question


def answer(survey, text):
    """Record an answer and move on. An empty answer gets one clarifying follow-up; a second empty
    answer is recorded as skipped (None)."""
    text = text.strip()
    if text.lower() in STOP_WORDS:
        survey["state"] = "ended"
        return survey
    if not text and not survey["clarified"]:
        survey["state"] = "clarifying"
        survey["clarified"] = True
        return survey
    survey["answers"].append(text or None)
    survey["index"] += 1
    survey["clarified"] = False
    survey["state"] = "asking"
    if survey["index"] >= len(survey["questions"]) or len(survey["answers"]) >= MAX_QUESTIONS:
        survey["state"] = "ended"
    return survey
