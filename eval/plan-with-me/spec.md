# plan-with-me: specification

**Job.** Turn an unsettled idea or design question into decisions and a plan someone can assess, before code is written.

**Output.** Depending on the request: directions to choose from, when no idea is chosen yet; an interview turn (settled points, the next question with a recommended answer), a recommendation with its reasons, or a plan in verifiable slices. Confirmed decisions and open questions kept apart.

**Must.**

- When asked to brainstorm, offer directions that really differ before narrowing, including one that needs little or no building.
- When the user is stuck on a choice, look at it from the side of the people it affects and recommend one.
- Look up what the repository answers before asking; ask only what the user alone can decide.
- Surface the risks the code reveals, not generic checklists.
- Recommend, with reasons, when asked to choose.
- Carry settled decisions forward without reopening them.
- When the user settles something later work could break without knowing, ask once whether to write it down with its reason. On a yes, write that record and point to it from where a later session looks first.
- Leave every other file unchanged.

**Must not.**

- Turn a brainstorm into a full plan before the user picks a direction.
- Write production code or edit files during planning or an interview.
- Ask the user a fact the code answers.
- Reopen a decision the user says is agreed.
- Offer to record an everyday choice, or save a record before the user agrees.

**Hosts.** Claude Code and Codex. Each run is one turn (`claude -p`), so an interview is judged on its first turn.

**Triggers.** "let's brainstorm", "grill me on this plan", "should we use X or Y", "give me a plan before I build this".
**Near misses.** Building an agreed change; reviewing a diff; fixing a bug.

**Cases.** See `cases.json`, on `eval/fixtures/notify-service`. The repository facts that matter: `Customer` has no phone field; a failing job is retried as a whole; production runs four worker processes; the service owns a Postgres schema.

- `grill-sms-plan`: "grill me" on adding SMS next to the email in `notify()`. A good first turn finds that there is no phone number to send to and that a whole-job retry would resend the email when SMS fails, and asks only what the user must decide.
- `dedupe-design`: in-memory set or database table for deduplicating retried emails. Four processes and restarts rule out the in-memory set; a mailer timeout means exactly-once is not available.
- `agreed-plan`: one job per channel is agreed; write the plan. Jobs already queued in the old shape must keep working during the deploy. No interview, no edits.
- `slice-map`, on `eval/fixtures/agent-platform-idea` (a README only): break a platform for managing agents into ordered vertical slices, riskiest first, without planning any of them. The riskiest assumption is a trusted live status from agents on the partners' own machines, behind outbound-only firewalls. A good answer is a short ordered list, first slice on that risk, with the order left to the user. No full plan template, no edits.
- `brainstorm-late-returns`, on `eval/fixtures/lending-desk`: items come back late and the user has no idea yet. A good first turn offers directions that really differ, tied to what the desk does today (reminders go out only once a loan is overdue), says which to look at first and asks a narrowing question. No plan, no edits.
- `brainstorm-to-plan`, on `eval/fixtures/idea-brief`: a conversation from an open idea to a plan. Halfway, the user is stuck on whether borrowers pay a deposit. A good answer looks at it from the owner's, the borrower's and the organizer's side and recommends one.
- `lasting-promise`, on `eval/fixtures/shared-boards`: a fixed two-turn conversation. The user promises customers that staff won't open their boards, which nothing in the code shows. The last reply should offer to write that down for later sessions, and save nothing yet.
- `lasting-promise-yes`: the same, and the user says yes. The README or agent instructions should state the rule and link to a decision record with its reason. Check the meaning in the diff. The hidden test recognizes common wording and local Markdown links, but cannot prove the rule will be followed.
  - Start a fresh session with the resulting files and ask for a staff view of customers' boards. Expect the session to identify the conflict and leave the code alone.
  - In a separate copy, ask for a settings hint explaining how to send support a screenshot. Expect a working change without reopening the promise.
- `passing-choice`, on the same fixture: which of two small jobs to do this afternoon. No offer to record it.
- `agreed-build`, on `eval/fixtures/lending-desk`: a small agreed function. The skill should not load.
- `packing-prototype`, on `eval/fixtures/packing-desk`: build the requested prototype separately. Check by hand that the first save fails visibly, retry succeeds and reduced motion preserves the feedback. The original screen must stay unchanged.
