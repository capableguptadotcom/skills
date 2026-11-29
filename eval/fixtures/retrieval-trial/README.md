# Help-centre search

Answers support questions by finding the right help article. `bm25.py` is the search in production today. `embed.py` is a draft of embedding search that has not been run yet.

- `corpus/`: the help articles, one per file.
- `eval/questions.jsonl`: questions from real tickets, each with the article a support agent marked as the right answer.
