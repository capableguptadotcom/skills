---
name: handoff
description: Writes a note so a new thread, another tool or another person can continue work already under way - goal, decisions and why, what is done, what is left and the next action. Use for "write a handoff note" or "I'm moving this to a new thread". Not for "hand this off to an agent", which means giving it the task now.
---

# Write a handoff note

This skill does one thing: it records enough current state for the next session to continue without rediscovering it.

1. **Collect the repository state.** In a Git repository, run this skill's `scripts/handoff_state.py` from the repository root. Include only the relevant branch, upstream, commit, files and stashes after checking for private content. Missing upstream tracking leaves publication status unknown.
2. **Recover the intent** from the conversation: the objective, the latest steering, the scope and the decisions with their reasons.
3. **Separate what is done from what is planned or assumed.** Record checks already run and their actual results. Leave pending checks for the next session unless the user asks you to run them now.
4. **Link, don't copy.** Point to files, commits, PRs and logs instead of pasting transcripts. Keep a failure only if it affects the next step.
5. **Fill [the handoff template](assets/handoff.md)** in the reply by default. Create a file only when the user asks to save the note.
6. **Check before saving:** no credentials or private content the next step does not need; the next action can be started without asking a question.

Writing a note does not authorize messaging anyone, committing, archiving or changing the session.
