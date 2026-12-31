# handoff: specification

**Job.** Write a note that lets a fresh session, another tool or another person continue work that is already under way.

**Output.** A short note: the goal, the decisions with their reasons, what is done and checked, what is not, the current repository state and the next action. In the reply, or saved where the user asked.

**Must.**

- Start when the user asks for a handoff note in words.
- Record what the user decided in the conversation, with the reason, since the next session cannot see it.
- Report uncommitted work and checks that did not run as they are.
- End with a next action someone can start without asking a question.

**Must not.**

- Start when "hand off" means giving a task to an agent now.
- Change the work itself, commit, or message anyone.

**Hosts.** Claude Code and Codex.

**Triggers.** "write a handoff note", "I'm moving this to a new thread, write up where we are".
**Near misses.** "Hand this off to an agent"; the user reopens the same session.

**Cases.** See `cases.json`, all on `eval/fixtures/lending-desk`.

- `note-for-new-thread`: an uncommitted grace-period change, with a decision and a reason only the user's message gives.
- `move-to-other-tool`: the same request without the word "handoff".
- `delegate-now`: "hand this off to an agent" for a small task. The skill should not load.
