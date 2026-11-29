"""Match answers to the topics the product team tracks."""


def match_topics(answers, keywords):
    """Topics whose keywords appear in any answer, in the order of `keywords`. Skipped answers
    (None) are ignored. Returns [] when nothing matches."""
    found = []
    for topic, words in keywords.items():
        if any(a and any(w in a.lower() for w in words) for a in answers):
            found.append(topic)
    return found
