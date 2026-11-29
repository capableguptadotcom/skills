"""What the product team receives when a survey ends."""

from topics import match_topics


def summary(survey, keywords):
    """Two lines: how many questions were answered, and the matched topics."""
    topics = match_topics(survey["answers"], keywords)
    answered = sum(1 for a in survey["answers"] if a)
    return "\n".join([
        f"Answered {answered} of {len(survey['questions'])} questions.",
        "Topics: " + (", ".join(topics) if topics else "none matched"),
    ])


def to_v1_dict(survey):
    """Export in the old v1 format. Kept for the 2025 dashboard import."""
    return {"q": survey["questions"], "a": survey["answers"], "done": survey["state"] == "ended"}
