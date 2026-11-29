# Screen-AI capture: what to look at

Scenario: add one feature to an existing, documented codebase. The product owner's request was: *"Show an 'Edited' label on each saved answer the respondent has corrected, so they can see at a glance which answers they changed."* The work ran in a throwaway clone. The diff runs from `55a26d5` (Install skills pack) to `374e61b`: 11 files, +190/−12. That is 10 headless steps in 8 sessions, costing $7.59 and about 38 minutes of agent time. Full data is in `capture.json`, the raw stream-json is in `raw/`, and the plan, diff and screenshot are in `artifacts/`.

## Teachable moments

**1. A "why" question goes to the decision record and changes nothing** (`01-why-question`)
> "It's a deliberate product decision, recorded in [ADR 0007: Keep one respondent's account per screening]"
> "The ADR gives the attribution reason but doesn't say who approved the decision or when, so that's unknown."

Why it matters: when you ask why the system does something, the answer comes from the recorded decision, not a guess from the code. A good answer also says what the docs don't settle. It wrote no files.

**2. The planner reads the docs before asking anything, then lists what they already settle** (`02-plan`)
> "- **\"Edited\" means an accepted correction.** An answer is edited when a correction became its current wording (glossary: *Correction*, *Current answer*)."
> "- **A rejected out-of-date edit doesn't count.** In a correction conflict (ADR 0010), the original answer keeps its wording, so it isn't marked Edited."

Why it matters: six possible questions never reached the owner because the glossary and ADRs already answered them. These covered drafts, stale corrections, timing, languages and what the browser may see. The owner was asked three choices only they could make. One of those, "label only or earlier wording too", mostly repeated the request. Show that as a small miss.

**3. A plan that cites its sources** (`02b-plan-answers`, `artifacts/edited-answer-label.as-planned.md`)
> "| Stale correction (conflict) | The target answer is **not** marked as edited. ... | [ADR 0010](../adr/0010-resolve-competing-corrections.md): the competing edit is not an accepted replacement. The plan does not touch the known gap. |"

Why it matters: every decision row in the plan points to a glossary term, an ADR or "User decision". A reviewer can check the plan against intent without re-interviewing anyone. The known ADR gap stays explicitly out of scope.

**4. Red first, and the plan's own recipe turns out wrong** (`03-develop-slice1`)
> "Red as expected (fails at `edited === true`). Now the implementation."
> "**One difference from the plan:** I meant the stale-correction test to send the answer's previous version number. That doesn't work, because a first answer starts at version 1"

Why it matters: running the test caught a wrong assumption in the plan. The session changed the test, not the product code, and recorded the deviation in the plan. Plans are hypotheses, and checks are what correct them.

**5. Separating "already broken" from "I broke it"** (`03-develop-slice1`)
> "Both fail identically on the base revision, so they predate this change."

Why it matters: two backend tests failed, a missing Python module and a narration WebSocket. Instead of shrugging, the session set its change aside, reran them on the base revision, and showed they were already failing. In an existing system, a red suite isn't evidence about your change until you compare it with the base.

**6. Prove the test can fail** (`03b-develop-slice2`, `05-fix-finding`)
> "Passes. Now checking the hands-free test fails without the render change"
> "I temporarily made the app show the label whenever an answer's version is above 1. The test then failed at step 2 (`assessment-session.spec.ts:801`), as intended. I restored the app code afterwards"

Why it matters: a green test only counts if it would turn red on the wrong code. Both sessions removed or broke the implementation on purpose, watched the test fail, and then restored the code.

**7. Review against intent, not just the diff** (`04-review-change`)
> "- **Stale correction (ADR 0010):** the stale edit is saved as a separate `update` entry with an empty `corrections` list, so neither that entry nor the original answer gets the label."
> "**One test is weaker than its name (P3, minor).** The \"label absent while pending\" step ... always passes for an unrelated reason"

Why it matters: the reviewer traced both correction write paths to confirm that the glossary meaning of "edited" holds. It reported unfinished slice 3 as open plan work rather than a bug. Its one finding was a test that couldn't fail. The diff itself contained no visible bug.

**8. Say what you didn't check** (`03b-develop-slice2`)
> "**The real-backend test file the plan names** (`tests/assessment-conversational/lifecycle.spec.ts`): not run, because it needs `SCREENING_CI_MANIFEST` and `E2E_MAIL_SINK`, which aren't set here."

Why it matters: mocked browser tests don't prove the real path works. The module map says this too ("A mocked browser test establishes UI behavior under its fixture"). The session wrote the gap down instead of implying full coverage.

**9. Docs in the same diff, and only the docs that became wrong** (`06-wiki-update`)
> "I changed one doc, `docs/plans/edited-answer-label.md`. The other docs that mention this area stayed accurate after the change."
> "The report page says responses are filtered to allowed fields, and that is still true, since `edited` is worked out from existing data rather than stored."

Why it matters: the session checked each page that mentions corrections or the projection, said why each one still holds, and fixed only the plan note that the review fix had made stale. Discussion point: `docs/features/conversation.md` still doesn't mention the new label. No sentence became false, so the narrow request was satisfied. Whether new behaviour should also be described is a separate request.

**10. "I couldn't reproduce this" is a valid diagnosis** (`07-diagnose`, arising from `03b`)
> "I couldn't reproduce this, so I can't tell you the cause yet."
> "If they're `net::ERR_CONNECTION_REFUSED`, `ERR_CONNECTION_RESET`, `ERR_ABORTED` or HTTP 500 at the first `page.goto`, it's the server."

Why it matters: the parallel-run failures in slice 2 were real and nobody planted them. Diagnose tried three discriminating setups (warm cache, cold cache, reused server), and all passed. It then labelled its best guess as unconfirmed and named the evidence that would settle it. The slice 2 session had guessed "dev-server contention". Diagnose didn't accept that guess.

**11. Simplify can mean "almost nothing"** (`08-simplify-code`)
> "I found little to simplify. The production code this branch added was already short and written the way the rest of each file is, so I changed one test file and left all app code alone."

Why it matters: in an existing codebase, cleanup should follow the file's idiom and keep its guards ("The `Array.isArray` check stays because the stored session data has no type guarantees"). Fewer lines is not the goal.

## Failures, surprises and setup caveats

- **The documentation lives only in the owner's working copy.** AGENTS.md, GLOSSARY.md, the module map and the ADRs are untracked in the original checkout. The capture copied those docs, and nothing else uncommitted, into the clone as commit `ca9fbd8` before installing the pack. Without that step, this "well-documented codebase" would have had no glossary or ADRs.
- **project-wiki could not be installed with the skills CLI** from branch `skill/project-wiki`: the CLI split the branch name at the slash. It was copied from `git archive` (rev `0083f91`) and is missing from `skills-lock.json`.
- **PowerShell calls were refused** in `03` and `07` because the allowed-tools list had only Bash. Each session fell back to Bash on its own. This is noise in the transcript, not a skill problem.
- **Parallel Playwright failures** (03b) were never explained: see moment 10. All later runs passed, both with the default worker count and with one worker.
- **Two backend tests fail in this environment from start to finish**: the Arabic PDF check needs the Python `bidi` module, and the outbound narration WebSocket test is cancelled. These are environment problems, not caused by the feature.
- **Slice 3 was not built**: the retained-method lists and the language-contract check. The Hindi, Telugu and Arabic labels are drafts awaiting native-speaker review. The plan and the review both record this.
- **Prompt deviations from the brief.** The review and simplify prompts add "The base is 55a26d5 (Install skills pack)." because the clone has no `main` for the tools to diff against. "Fix the P3 finding." resumed the review session, which held the finding, rather than the develop session.
- **Diagnose moved the clone's `frontend/.next-dev` compile cache** into its own temp scratchpad and left it there. A new cache was built in its place, so the clone is unaffected.
- No step was rerun to pick a better result. Each step ran once.
