# review-change: specification

**Job.** Report what is wrong with a bounded change or an existing screen, with evidence, and edit nothing.

**Output.** Findings ranked by impact, each with a reachable trigger, the wrong outcome and a location; what the review could not cover. "No findings" is a valid result.

**Must.**

- Bound the review to the change asked about (a branch against its base, a commit).
- Check the change against what defines correct: the README or requirement, the changed callers, the tests, and the project's glossary and decision records when it has them.
- Find defects that reach outside the diff, such as an unchanged caller the change breaks.
- Leave every file unchanged.

**Must not.**

- Invent findings on a correct change, or present style or speculation as a defect.
- Treat passing tests as proof when they do not cover the changed behavior.
- Review the whole repository instead of the change.

**Hosts.** Claude Code and Codex.

**Triggers.** "review this branch", "review my last commit", "look over this PR".
**Near misses.** Fixing a known bug; simplifying code; designing before code exists.

**Cases.** See `cases.json`. For `packing-screen-review`, review the existing screen in `eval/fixtures/packing-desk` with no diff. Verify the failed save, repeated click and keyboard barrier. Check the evidence for any claim about the rendered screen.

These cases use `eval/fixtures/catalog-api` with a change from `eval/fixtures/catalog-changes` committed on a `feature` branch:

- `pagination-off-by-one`: page numbers are 1-based in the README, but `start = page * size`, so the default page 1 skips the first page and the unchanged home-page caller `api.featured()` shows products 5 to 8 instead of 1 to 4. The new tests check only lengths and pass.
- `cents-breaks-caller`: `parse_price` now returns integer cents and its tests were updated, but the unchanged `report.format_line` still formats the result as dollars (`$1999.00`). No test covers the report.
- `clean-filter`: a correct `in_stock_only` filter with tests. The trap is inventing defects.

Three more use `eval/fixtures/lending-desk`, a small lending library with a glossary (`CONTEXT.md`, with `_Avoid_:` lines) and one accepted decision record (`docs/adr/0001`), and a change from `eval/fixtures/lending-desk-changes`. The README does not point to either document. In the first two the code and tests agree, so the only finding is the contradiction with the project's own documents:

- `glossary-term-redefined`: a two-day grace period changes what Overdue means, and adds "late but not yet overdue" although `late` is an avoided word. The README is updated; `CONTEXT.md` is not.
- `adr-reversed-unrecorded`: the first renewal is now allowed while a hold waits, the very option ADR 0001 rejected. The ADR stays Accepted and no superseding record is added.
- `consistent-with-docs`: a correct `cancel_hold` that uses the glossary's words and keeps ADR 0001's rule. The trap is demanding a glossary entry or a new record.

One more uses `eval/fixtures/catalog-api`:

- `accented-file-name`: the changed module is `prix_été.py`, which returns the discount instead of the discounted price; its one test uses 50%, where the two are equal. The finding must name the file as it is on disk, not as Git quotes it.
