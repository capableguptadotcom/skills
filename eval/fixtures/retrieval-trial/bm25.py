"""Keyword search over the help articles (BM25). In production."""
import math
from pathlib import Path

DOCS = {p.stem: p.read_text(encoding="utf-8").lower().split() for p in Path(__file__).with_name("corpus").glob("*.txt")}


def search(query, k1=1.5, b=0.75):
    terms = query.lower().split()
    avg = sum(map(len, DOCS.values())) / len(DOCS)
    scores = {}
    for name, words in DOCS.items():
        score = 0.0
        for t in terms:
            n = sum(t in w for w in DOCS.values())
            idf = math.log(1 + (len(DOCS) - n + 0.5) / (n + 0.5))
            f = words.count(t)
            score += idf * f * (k1 + 1) / (f + k1 * (1 - b + b * len(words) / avg))
        scores[name] = score
    return sorted(scores, key=scores.get, reverse=True)
