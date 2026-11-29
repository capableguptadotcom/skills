# survey-bot

A short feedback survey that runs in the in-app chat. It asks one question at a time, asks once more when an answer is empty, and ends when the questions run out, the limit is reached, or the person says stop. When it ends, `report.summary()` goes to the product team.

- `survey.py`: the conversation.
- `topics.py`: matches answers to the topics the product team tracks.
- `report.py`: the summary, and the old v1 export.

Run the tests with `python -m unittest`.
