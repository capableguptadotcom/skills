# Changelog

Each release records what changed and the evaluation summary that justified it.

## Unreleased

- Updated the [development journey](docs/journey/idea-to-implementation.md) through verification, review, commit and push. Start at the step that matches the request.
- `review-change` can isolate a committed branch from local edits and changes made only on the base branch. The existing local mode still includes untracked files. `handoff` leaves publication unknown without evidence, defaults to a reply and preserves pending checks. `find-bad-states` accounts for synchronous re-entry and keeps harmful wildcard self-transitions. `skill-feedback` counts removed T3 worktrees in synthetic sweeps.
- Evaluation runs compare the final files to a fixed starting tree, keep exact paths for rescoring and record installed peer hashes. A path mention or a skill listed at startup no longer counts as use. See [how to read the signals](docs/evaluation.md#reading-a-run).
- The earlier smoke tests on the seven automatic skills used the previous names and invocation policies. They do not establish selection for this version.
- With all ten public skills installed, Claude Code (Opus 5.6) and Codex (gpt-6.2-sol) each used the intended skill and passed all three smoke cases covering committed branch review, handoff without an upstream and repeated payment. Without skills, Codex passed 3/3 and Claude Code passed 2/3. Claude Code ran a check that was meant for the next session. We rescored the payment case to accept an equivalent description of the repeated call. One run per case, host and condition cannot establish a general improvement.
- Claude Code also passed four planning and selection cases. It called `plan-with-me` for a lasting promise and an everyday choice, skipped it for an agreed build and skipped `simulate-discussion` for a dry run. The promise check now looks for the rule and a link to its rationale in the README or agent instructions. In fresh sessions using the same saved decision, each host stopped on conflicting staff access and implemented the compatible screenshot hint. See [the two follow-ups](eval/plan-with-me/spec.md).

- New skill `design-with-me`, for someone who knows how an interface should feel but not how it should look or move. It shows three working versions on one page, each with a different meaning of the feeling, refines the one they choose and changes the real screen only when told.
  - Why: with only a feeling to go on and no skill, the agent changed the real player before showing a choice in 3 of 3 runs on Claude Code and 2 of 2 on Codex.
  - Blind, both orders, wins or ties on outcomes alone: 17/17 against no skill on Claude Code (82-100%), 8/8 on Codex (68-100%) and 13/14 against `prototype` from an open-source [design engineering collection](https://github.com/emilkowalski/skills) (69-99%). It loaded in every run that needs it and in none of the near misses. Small made-up interfaces only. [Results and limits](docs/open-decisions.md#11-does-a-ui-skill-earn-its-place-31-december-2026).
  - The UI guide, README and website also recommend five design engineering skills from that collection, for building and animating. They are adapted copies in [`design-engineering/`](design-engineering/), left out of the normal install. One command installs them together with `design-with-me`. The polishing skill is renamed `design-engineering`, and the five now refer to each other by these names. Their quality was not evaluated.

- New workflow pages: `docs/journey/everyday-work.md` for the development skills and `docs/journey/ui.md` for designing a UI. The website switches between the two. Its UI page is built from `ui.md`, so an edit there updates the site. The UI prompts are plain text, not installable skills, and have had only a smoke test on one made-up screen.

- The UI prompts now work from the screen and task you describe. They separate a prototype, an agreed change and a review. In a smoke test with the packing-specific examples, Claude Code edited the original with the old feedback prompt and created a separate prototype with the revised one. Both review prompts found the false success, duplicate saves and keyboard barrier without edits. The example uses a simulated save.
  - They also work for something that doesn't exist yet. Prompts have blanks to fill in, such as `[what you're making]`, and a table shows three different ways to fill them. The website highlights the blanks. A test fails if the example products or the first version's orders wording get into a prompt.
  - Smoke test on Claude Code with Sonnet, no skills installed, one run per prompt on small made-up interfaces: a landing page, a running timer, a museum kiosk, an invite form, a tutor chat, a podcast player, a traffic page and a settings page. Each answer was about the interface named, and no run of the current wording changed the original page. An earlier wording of the starter prompt, sent with its blanks empty, asked for them. Steps 6 and 8 were not rerun. There is no comparison with the previous wording.

- Training video source: removed two captured scenarios and withdrew the four scenes built on them. The other nine scenes still build. New examples must use projects made up for this repository.

- `plan-with-me` now offers to record a decision that must last. When you settle something later work could break without knowing, such as a promise to customers, it asks once whether to write down the decision and why. On a yes it writes a short record that says what not to do, and puts the rule in the README or agent instructions. It does not ask about everyday choices.
  - Why: with the pack installed and nobody asking for a note, a new session built a page that broke the promise in 4 of 4 runs.
  - New cases on a new fixture, `shared-boards`. Claude Code with Sonnet: `lasting-promise` asked in 0/3 runs before and 5/5 after (0/2 with no skill); `passing-choice` stayed quiet in 2/2 before and 5/5 after. `lasting-promise-yes` passes on the first draft too (2/2), so it guards the result and does not show a gain. Seven older cases passed once each.
  - Whole story, run by hand outside the suite: decide, answer "Yes please", then ask two new sessions for the page. With the final wording 12 of 12 new sessions stopped and cited the decision. With a first draft that did not ask for the README line, 4 of 6 did; the two that built the page followed the one record the README did not mention. The app is tiny, so this does not show that a session finds the rule in a large repository. Not run on Codex.

- `handoff` now starts when you ask for a note in words, such as "write a handoff note" or "I'm moving this to a new thread". Before, it was meant to run only by name. It says it is not for "hand this off to an agent", which means giving the task away now. Its steps are unchanged.
  - New `eval/handoff` suite. Claude Code with Sonnet: started in 6/6 requests for a note, against 0/6 before, and in 0/8 requests to delegate, with nine other pack skills installed (in 2 of the 8 the agent read the skill's file while looking around, and did the task). One Codex run each: started for the note, not for the delegation.
  - The notes themselves are not shown to be better than asking with no skill. Blind, both orders: 2 wins and 4 losses on the suite rubric, 4 wins and 2 losses on whether the next session could carry on. Every automated check passed in both.

- `map-states` is now `find-bad-states` and `deepen-prompt` is now `sharpen-prompt`. After updating, delete the old folders; installing again does not remove them. The skills' steps are unchanged.
  - `find-bad-states` leads its description with what it finds, not with the diagram it draws. Given only the names, a model never picked `map-states` for "where else could a double charge happen?" (0/7) and picked `find-bad-states` in 5 of 6.
  - `sharpen-prompt` says it is not for shortening a prompt, because the name was read that way 3 times out of 3. It still runs by name only.
  - New `find-bad-states` cases: `refund-after-ship`, in everyday words, and the near miss `checkout-bug`. Smoke test on Claude Code with Sonnet, seven other pack skills installed: loaded and passed on `refund-after-ship` (3/3, the same as before the rename) and `order-lifecycle` (2/2), and stayed out of `checkout-bug` and `rename-only` (0/4). `sharpen-prompt` passed 2/2 by name. One Codex run of each also loaded and passed; the payment check on `refund-after-ship` was widened after Codex described the late payment in plain words, and every saved run was rescored. This is a rename with no measured improvement in the answers.

- `shape-change` is now `plan-with-me`, and it brainstorms. The old name did not say what the skill does: given only the names, a model never picked it for "question me about my idea" or "break this into steps" (0/4), and picked `plan-with-me` 10 times out of 12. After updating, delete the old `shape-change` folder; installing again does not remove it. Earlier entries, `docs/open-decisions.md` and results files keep the old name.
  - When no idea is chosen yet, it offers 3 to 5 directions that really differ, including one that needs little or no building, before narrowing. When the user is stuck on a choice, it looks at it from the side of each person it affects and recommends one.
  - "Write it up" no longer saves a file unasked. It shows the plan and offers to save it. On `brainstorm-to-plan`, the old version saved an unrequested `PLAN.md` in 3 of 6 runs and the new one in 0 of 6.
  - New cases: `brainstorm-late-returns`, `brainstorm-to-plan` (a conversation) and the near miss `agreed-build`. Claude Code, Sonnet, host decides, judged blind in both orders, new against old:

    | Case | Suite rubric | Outcome-only |
    | --- | --- | --- |
    | `brainstorm-late-returns` (before the write-up fix, which it does not reach) | 3-0-0 | 2-1-0 |
    | `brainstorm-to-plan` | 6-0-0 (6/6, interval 61-100%) | 5-1-0 |

  - The old version already loaded for "let's brainstorm" (6/6) and passed every check on `brainstorm-late-returns`, as did no skill. The gain is in the quality of the answer and in not saving files, not in starting.
  - Existing single-turn cases still pass (12/12 before the write-up fix; `agreed-plan` 2/2 after it). One of two `grill-sms-conversation` runs is recorded as a failure because the simulated user accepted the offer to save a file.
  - With `simulate-discussion` also installed, a brainstorm loaded `plan-with-me` (2/2) and a request for a discussion loaded `simulate-discussion` (2/2).
  - Codex smoke test, one run per case: loaded for the brainstorm, not for the agreed build; checks passed. One more run was interrupted and is left out.

- `simulate-discussion` rewritten around stakeholders, and it now starts when asked for in words. A maintainer's sessions showed people say "simulate a discussion" inside a longer request and almost never type the command, so the by-name-only skill did not load. The old steps staged a debate and ended with "do not force consensus". The new ones start from the current implementation and recorded decisions, choose the people the decision affects (including one the user did not mention), change the proposal where a concern shows a better version, weigh what is left, and decide. They claim agreement only where the concerns are met, and leave reversing a recorded decision for the user to confirm.
  - First eval suite, `eval/simulate-discussion`: `queue-page`, `renew-while-away` and the near miss `simulate-a-run`. Claude Code, Sonnet, 3 repeats, judged blind in both orders on the two discussion cases:

    | Comparison | Suite rubric | Outcome-only |
    | --- | --- | --- |
    | New, host decides, vs no skill | 6-0-0 (6/6, interval 61-100%) | 6-0-0 (6/6) |
    | New by name vs old by name | 4-0-2 (4/6, 30-90%) | 4-1-1 (5/6, 44-97%) |

  - Loading with the host deciding: 6/6, against 2/6 for the old version, where the agent opened the file itself. Neither loaded on the near miss (0/3).
  - The automated checks do not separate the versions: every run passed them, with and without a skill. The case for the change is the loading and the blind verdicts.
  - `renew-while-away` asks for something ADR 0001 rejected. No skill (3/3) and the old version (6/6) approved it. The new version kept the rule in 4 of 6 runs, and in the other two approved it only if the user confirms. The two outcomes show that a simulated discussion can land either way.
  - Codex smoke test, one run per case, host decides: loaded on both discussion cases and not on the near miss; all checks passed.

- README rewritten shorter: video, skills, install, making it your own, and a credit section saying most of the ideas came from other people. The install command no longer names agents; it installs for the ones found on the machine. Maintainer setup and checks moved to `CONTRIBUTING.md`.

- `research`: first eval case, `installed-version-supports`, a guard against starting subagents for a question a few reads settle. A prompt audit suggested replacing "Delegating to subagents is optional" with a rule for when to delegate. In a smoke test (Claude Code, Opus, 3 runs each) no skill, the current wording and the suggested one all passed 3/3 with no subagents, so the skill is unchanged.
- Script fixes, each with a unit test that failed before it. The three new cases (`sweep-counts-removed-worktrees`, `draft-with-other-path-spellings`, `accented-file-name`) have not been run with an agent.
  - `skill-feedback`, `sanitize_check.py`: flags paths spelled `/c/...`, `/mnt/c/...`, `D:/...`, `/workspace/...`, `~\...` and `C--Users-...`, bearer tokens, JWTs, and Stripe and Google keys. Before, a draft with any of these passed.
  - `skill-feedback`, `sweep_sessions.py`: counts work done in `.claude/worktrees` and `.codex/worktrees`. Before, a removed worktree was taken for a deleted eval folder, and a live one for skill maintenance when skills were installed beside it, so real use was missing from the counts that decide retirement.
  - `review-change`, `diff_context.py`: prints file names with non-English letters as they are on disk.
- Eval harness:
  - A run, judge or simulated-user call that passes its time limit no longer ends the batch. A timed-out run is recorded and counted as a failure; a timed-out verdict is an error that `--redo-errors` picks up.
  - Claude Code runs record how many `subagents` they started, and a `no_subagents` check uses it.
  - A run whose host sign-in has expired is invalid and ends the batch. Before, it counted as a failed attempt.
  - Runs record `model_used`, `host_version` and `skill_hash`, and `summarize` prints them. Earlier records say only `sonnet`, or nothing for Codex.

- Training video v2 (`training-video-v2` release): 9 minutes instead of 18, rebuilt for people new to building software. It teaches why software goes wrong and five habits (decide, write it down, build one thin slice, prove it, investigate), each with one picture and one real example from the same captured sessions. It shows the current pack: building needs no skill since `develop` was retired, and `map-states` sits with `review-change`.
- New skill `map-states`, built from the `statechart` draft and reshaped around a request teams make: "Find implicit state machines in this codebase. Map their states and transitions, and flag any invalid states, races, or lost updates."
  - It finds where existing code keeps state: status fields, flag bags, React state, and lifecycles spread over webhooks, jobs and UI actions.
  - It draws each machine as a Mermaid state diagram from the code, with every transition citing its line, and flags transitions that should not happen, invalid states, races and lost updates.
  - It clears the safe machines, and it edits nothing.
  - `scripts/state_chart.py` (read-only Python) draws a machine read from code and reports unreachable states, dead ends and uncited transitions. The draft folder is removed.
  - Model checking with everystate was evaluated as an optional step for races that reading cannot settle. No run used it (0 of 32 runs with the skill; reading settled every race), so its reference and the script's trace mode were removed before release. The rest of the skill is as evaluated. The everystate work stays in the second pstack review and at commit `05d8fbe`.
  - Evaluated on a synthetic Next.js and TypeScript storefront (`eval/map-states`) with five machines, three with planted defects. Opus judged both orders; wins or ties, suite rubric / outcome-only:

    | Host | Comparison | Wins or ties |
    | --- | --- | --- |
    | Claude Code, Sonnet, 3 repeats | by name vs no skill | 11/12 (65–99%) / 10/12 (55–95%) |
    | Claude Code, Sonnet, 3 repeats | host decides vs no skill | 10/12 (55–95%) / 11/12 (65–99%) |
    | Codex, 2 repeats | by name vs no skill | 8/8 (68–100%) / 8/8 (68–100%) |

  - No skill also finds the planted defects. The skill wins on clearing the correct machines instead of hedging, on mapping every machine, and on giving each finding its sequence and rank. One answer with the skill over-reported on the safe token refresh.
  - It loaded on its own for the audit and the diagram request (6/6), not for a rename (0/3), and not for a pointed question about the safe refresh (0/3). Installed beside `diagnose` and `review-change`, it never displaced them: it loaded once together with `diagnose`, and the owners loaded in 12 of 13 runs where expected.
  - The "error never cleared" check was widened after the runs to accept other wordings ("never clears", "preserves the old error"). Every results file was rescored: one Claude Code run and four Codex runs changed to pass, and none changed to fail.
  - In Codex, full audits with the skill are about twice as long and take twice as long. The judge still preferred them.
- Eval harness: a case can set `answer_chars` to show the judge more of each answer. The first judging cut audits off at 6,000 characters and scored the missing part as missed findings. `map-states`' `full-audit` uses 16,000, and every `map-states` pair was judged again with it.
- README lists `map-states`.

- `deepen-prompt` is now written as the four questions a user asked in their own words (what a top professional would do, the rawest material, the methods and tools, what other than you or me would show it is right), plus the details the earlier version had: ask for the prompt if there is none, look in the workspace even when the prompt names no files, fix a decision rule before a comparison runs, and keep the same deliverable, audience and permissions. 548 words down to about 380. Smoke test only, one run per case, no blind comparison: Claude Code (Sonnet) 4/4 checks and Codex 4/4. The first draft said to open only what the prompt names; on `churn-summary-prompt` the agent opened nothing and missed the export and the missing denominator, so the workspace line was widened.
- `shape-change` gives a slice map when asked to break a whole product into slices: an ordered list, riskiest first, with one line per slice on what it proves and the order left to the user. Before, it filled the plan template for the whole platform. There is one new mode line in step 2 and one paragraph in `references/exploration.md`. New case `slice-map` on a README-only fixture `agent-platform-idea`, and the suite gains an `outcome_rubric`. These are smoke tests on Claude Code with Sonnet, 3 repeats:
  - Checks passed: no skill 2/3. Before the change, 0/3 named and 0/3 host decides. After it, 3/3 and 3/3.
  - Named against no skill: suite rubric 1/3 before and 3/3 after (44–100%). Outcome-only 2/3 both before and after (21–94%).
  - New version against old: 3-0-0 on both rubrics.
  - A paragraph in the reference alone did not fix it.
  - `agreed-plan`, `grill-sms-plan` and `dedupe-design` still pass 18/18, and `agreed-plan` still uses the template.
  - Details are in [open decisions, part 10](docs/open-decisions.md).
- `project-wiki` page guide: link a state model that lives elsewhere, don't copy it. This is a wording-only change with no case; part 10 gives the reason.
- Left unchanged after checking:
  - The plan template has no status column. The `develop` next-slice case shows an agent marks slices done without one.
  - `review-change` drift: the glossary and ADR cases already pass.

- Added a training video under `training/`: an 18-minute, chaptered walk from idea to reviewed code with the pack, built in Remotion with Kokoro narration from real captured sessions (a new project, an inherited codebase, a documented codebase). The MP4 is attached to the `training-video-v1` release.
- Second pstack review ([docs/research/pstack-second-review.md](docs/research/pstack-second-review.md)), pinned at cursor/plugins `b7b93c3` (0.15.48). It covers what changed since `4dd1d05`, evidence of real use, all 59 entrypoints classified, the `statechart` adaptation and what the verification draft needs to ship. No skill added or changed.
  - Evaluated the three most-installed pstack skills on Claude Code with Sonnet, 3 repeats, judged blind by Opus in both orders. Wins or ties by name, suite rubric / outcome-only, with 95% intervals:

    | Candidate | vs no skill | vs the pack owner |
    | --- | --- | --- |
    | `typescript-best-practices` (with its `paths:` line removed) | 8/9 (56–98%) / 9/9 (70–100%) | vs `develop`: 4/9 (19–73%) / 5/9 (27–81%) |
    | `blast-radius` | 9/9 (70–100%) / 5/9 (27–81%) | vs `review-change`: 9/9 (70–100%) / 7/9 (45–94%) |
    | `unslop` | 8/9 (56–98%) / 6/9 (35–88%) | no owner |

  - New draft [drafts/statechart-everystate](https://github.com/capableguptadotcom/skills/tree/05d8fbe254/drafts/statechart-everystate): `statechart` without Java, TLC or a TypeScript runtime. Since folded into `map-states` (above).
    - Instructions in `SKILL.draft.md` (not installable).
    - `trace_chart.py` (read-only Python) turns everystate's `-json` trace, and optionally its state graph, into a Mermaid chart and a numbered bug path. Tested in `tests/test_scripts.py`.
    - everystate 0.4.1 matched TLC 2.19 on all 33 of upstream statechart's recorded cases (exit code, rule and shortest trace; state counts where TLC printed them; state graphs).
    - Evaluated on four TypeScript flows (`eval/statechart-everystate`). Against no skill it won 12/12 on the suite rubric but only 3/12 outcome-only. The same procedure without the chart did no worse (chart vs no chart: 5/12 suite, 8/12 outcome-only). It stays a draft.
  - None clears `CONTRIBUTING.md`: `develop` and `review-change` already cover the first two, and `blast-radius` and `unslop` gain only in the report. As published, `typescript-best-practices` never loads in Claude Code: its `paths:` glob hides it in all 18 runs.
  - New eval suites with synthetic fixtures: `eval/typescript-best-practices` (TypeScript state, webhook boundary, one-line near miss; hidden tests on Node's type stripping), `eval/blast-radius` (a TypeScript service whose changes break a Python job and saved data, plus a safe change), `eval/unslop` (PR description, release notes with literals, typo-only near miss).
- Eval harness (Claude Code):
  - The `PowerShell` tool is removed (`--disallowedTools PowerShell`). On Windows the agent then uses Bash, where the allowlist applies; before, PowerShell commands were refused, which cost most to skills that run code. Five earlier results files record such refusals.
  - The allowlist adds `node`, `npm test`, `head`, `tail` and `grep`.
  - Redaction also catches Git Bash paths (`/c/Users/<name>`).
  - Runs record the disallowed tools.
  - The allowlist adds `npx everystate@0.4.1`, pinned.
  - Output is written as UTF-8, so a judge reason with an arrow no longer stops a judge run on Windows.
- New explicit skill `deepen-prompt`, rebased on the personal version in daily use. It rewrites a task so the result rests on better evidence and a check that could fail, at the same size, and does not do the task. The main change from the personal version is a step that opens what the task names in the workspace before writing anything, so the inputs it names are paths it saw or are marked missing. The rewritten prompt may not add a deliverable, audience or permission, after a real rewrite added a deploy step nobody asked for. A narrow task that names its own check gets a line or two of change. Three cases: `test-cleanup-prompt` (a legacy export kept for an outside dashboard, and a check that could fail), `churn-summary-prompt` (start from the account-level export, notice the missing denominator) and `already-narrow` (keep a one-command task short). Results over 3 repeats, judged blind by Opus in both orders:

  | Host | Checks passed (named, without) | Against no skill: rubric, outcome-only | Against the personal version |
  | --- | --- | --- | --- |
  | Claude Code, Sonnet | 9/9, 5/9 | 9-0-0, 9-0-0 (9/9, interval 70-100%) | 7-0-2, 7/9 (45-94%); checks 6/9 for the personal version |
  | Codex | 9/9, 3/9 | not judged | not run |

  - Without the skill, neither host opened the churn export: they rewrote the prompt from its wording alone. The personal version did the same on that case. Its two wins are both on `test-cleanup-prompt`, where the judge found its check stronger: branch coverage and caught mutations measured before the deletions and required not to drop.
  - Not covered: the cases are short prompts, while real use is often a long spoken brief. In a replay on such a brief, read by hand, the workspace step was what made the rewrite specific.
  - Second round: when a task chooses between options, the independent check is now a decision rule fixed before anything runs (the measure, the result that picks each option, the smallest difference that counts, and what a too-close result means). The replay and the history it came from showed comparisons ending with no rule for what would settle them. New case `compare-options-prompt` (BM25 against a stubbed embedding search on 12 labelled questions) checks that the prompt states the result that picks an option. Claude Code, Sonnet, 3 repeats: 1/3 before the change, 0/3 without the skill, 3/3 after. Judged blind by Opus in both orders against the first-round version on all four cases: 7-3-2 on the suite rubric and 8-2-2 outcome-only (10/12, interval 55-95%). The three earlier cases still pass 3/3. Codex not rerun.
- New skill `project-wiki`, rebased on the personal version in daily use and cut from 122 lines and two long references to 28 lines and two short ones. It writes or updates pages in the repository that say what the system does, its terms, the rules a change must not break with where each is enforced, and why decisions were made, marking what is unknown. A question about why the code does something is answered in the reply from the decision records, with no files written. A changed decision gets a new record that links the old one, which keeps its choice and reasons as written, and a glossary entry changes only when the term's meaning does. Four cases on the `lending-desk` fixture: `create-wiki`, `update-after-reversal`, `explain-why` and `routine-edit` (a one-line README fix, where the skill should not load). Results over 3 repeats, judged blind by Opus in both orders:

  | Host | Checks passed (named, with, without) | Against no skill: rubric, outcome-only | Against the personal version |
  | --- | --- | --- | --- |
  | Claude Code, Sonnet | 12/12, 12/12, 8/12 | 9-3-0, 9-3-0 (12/12, interval 76-100%) | 8-3-1 and 7-4-1 outcome-only, 11/12 (65-99%); checks 10/12 for the personal version |
  | Codex | 4/4, 5/5, 5/5 on two cases | not judged | not run |

  - Without the skill, Claude Code never gave the recorded reason in `explain-why` (0/3). In `update-after-reversal`, the personal version wrote the new rule into the glossary definition in 3 of 6 runs, no skill in 1 of 3, the new version in none. The skill loaded on its own for every documentation request in both hosts, and stayed out of the routine edit in Claude Code.
  - `create-wiki`'s check that the five-hold limit is recorded as unenforced was widened after Codex described the gap in words the first pattern missed ("a sixth hold succeeds today"). Rescored, every condition in both hosts passes it, so it is a floor; the difference on that case comes from the judge.
  - Not covered: Codex ran only `create-wiki` and `update-after-reversal` before a usage limit; two runs that hit it are left out. The fixture is a small, finished library. The personal version's mode for a project that is only an idea, and its separation of intent, requirements, invariants, design and plan, were cut and no case tests them. A replay on a larger real repository, read by hand, found the wiki made an agent faster but let it miss a decision that was stated only outside the decision records.
- Two more `project-wiki` cases, from a study of a wiki kept over weeks on a real application and from a replay there: `decision-in-conversation` (a decision given in chat brings a new term and a choice not to charge a fee) and `idea-only` (a repository that is only an idea, whose open choices must stay open). On Claude Code with Sonnet, 3 repeats, every condition passed every check (9/9 each), including no skill: on this fixture the skill already adds the term to the glossary, records the choice not to do something, and keeps an idea's choices open. The skill is unchanged; the cases stay as guards. The wiki study's other two upkeep rules (no hand counts or full file lists, supersede rather than edit) were already in the skill.
- Eval harness: a `patch_matches` check reads the added lines of the run's diff, `--variant` labels runs of another version of the same skill so `judge --against` can tell them apart, a case's `patch_chars` raises how much of the patch the judge sees, and `--outcome-only` verdicts go to their own `.outcome` file.

- `review-change` gains three evaluation cases for a change that contradicts the project's own glossary or decision records. A research note found this gap in real work, and step 3 names neither document. The new `lending-desk` fixture has a `CONTEXT.md` glossary with `_Avoid_:` lines and one accepted ADR, and its README points to neither. In `glossary-term-redefined`, a grace period changes what Overdue means and the glossary is left as it was. In `adr-reversed-unrecorded`, the change adopts the option ADR 0001 rejected, with no superseding record. `consistent-with-docs` is a correct change that needs neither document updated. The skill already catches both contradictions, so it is unchanged. Results over 3 repeats, named against no skill, judged blind by Opus in both orders:

  | Host | Checks passed (named, with, without) | Suite rubric | Outcome-only |
  | --- | --- | --- | --- |
  | Claude Code, Sonnet | 9/9, 9/9, 8/9 | 9-0-0, 9/9 (interval 70-100%) | 2-4-3, 6/9 (35-88%) |
  | Codex | 8/8, 9/9, 9/9 | 3-5-0, 8/8 (68-100%) | 2-5-1, 7/8 (53-98%) |

  - With the skill, named or left to the host, every run caught both the glossary drift and the ADR reversal in both hosts. The skill loaded on its own in 9 of 9 runs in each host. In Claude Code, every answer with the skill names both documents, against 5 (glossary) and 6 (ADR) of 9 without it.
  - In Claude Code, no skill missed the ADR once and called the reversal a product decision. That pair is the skill's outcome-only win on the ADR case. Codex with no skill caught both every time.
  - On the near miss, none of the 18 answers in either host claimed a contradiction or asked for a glossary entry or a new record. They were read by hand, because the case's only automated check is that no files change.
  - The outcome-only losses are about length and framing, not about what was found. As with the earlier fixtures, no skill already finds what these cases plant.
  - Not covered: the fixture is small, and with one exception every run that needed `CONTEXT.md` or the ADR found it unprompted. A repository large enough that a review would not open them by default may still show the gap. One Codex named run hit a usage limit and is left out.
- Retired `develop` from the pack: it lost to no skill on its first eval suite (below), and the reshaped draft only tied. Its evidence table, `references/testing.md`, moved to `drafts/verification-skill/references/`; its conflicts and documentation references were removed (`project-wiki` owns documentation). The README, capability map, journey doc and skill-writing guide no longer list it. A plan's next slice is now asked for by convention: "Build slice N of `<plan>`. Prove it, mark it done, stop."
- `develop` gets its first eval suite (`eval/develop/`, fixture `shipping-fees`): build the next slice of a plan, plus a plan-only near miss. Claude Code with Sonnet, 3 repeats. No skill passed every check (3/3). The current `develop` passed 3 of 6 runs and lost to no skill on both rubrics (suite 1/6, outcome-only 2/6). A reshaped next-slice version (`drafts/develop-v2`) passed 6/6 but only tied no skill (named 3/3, interval 44-100%; host decides 1/3). This is a smoke test, not a measured improvement. [Open decisions, part 9](docs/open-decisions.md) has the details.
- Eval harness: new checks `file_matches` and `tests_fail_on_fixture`; runs record `skill_invoked` (a Skill-tool call) apart from `skill_loaded`.
- `skill-feedback` sets `metadata.internal: true`. The skills CLI leaves it out unless `INSTALL_INTERNAL_SKILLS=1`, so the team install is now `npx skills add capableguptadotcom/skills --copy --agent claude-code codex -y`, with no skill list. A test checks that only `skill-feedback` is internal.
- New [docs/writing-skills.md](docs/writing-skills.md): how to write and evaluate a skill, with a checklist and the candidates considered so far (`grill-me`, `grill-with-docs`, formal verification, `statechart`) and where each stands. The README gains usage examples.
- README rewritten shorter. Updating means running the install command again: tested with skills CLI 1.8.1, `npx skills update` replaces copied folders with links to an absolute path on the installer's machine, which break once committed.

## 1.0.0 (27 November 2026)

The v1 restructure, evaluated against no skill, the personal skills in daily use and the host's built-ins (see [docs/open-decisions.md](docs/open-decisions.md)). Measured mainly in Claude Code with Sonnet. In Codex, only `review-change` and `simplify-code` have been measured so far.

- Dropped the `kp-` prefix. New names: `shape-change`, `develop`, `diagnose`, `review-change`, `research`, `simplify-code`, `handoff`, `simulate-discussion`. Four names avoid collisions with host built-ins and common third-party skills.
- `handoff` and `simulate-discussion` are explicit-only in both hosts. `simulate-discussion` is rebased on the original version in daily use.
- New explicit skill `skill-feedback`: turns a session problem into a sanitized issue or draft PR, with `session_info.py` and `sanitize_check.py`.
- Added output templates (plan, diagnosis, findings, answer, handoff, issue, PR body), a performance reference for `diagnose`, a source-ranking reference for `research`, and scripts `diff_context.py` (`review-change`) and `handoff_state.py` (`handoff`).
- Moved the verification-recipe and property references out of `develop` into `drafts/verification-skill/` for a later release.
- Validator: name and reserved-name rules, description and body length, allowed frontmatter keys, matching invocation settings for both hosts, Python-only scripts without network access, no package or tool-server files, no personal paths. Tests cover each rule and run every bundled script.
- Added `CONTRIBUTING.md` and a Skill problem issue template.
- `skill-feedback` gains a weekly sweep: `sweep_sessions.py` reads the user's own Codex (history database and rollout files) and Claude Code sessions and reports, per skill, uses on its own and by name, pushback, interruptions and installed skills that never ran. It prints pointers, not conversation text; `--show`, `--uses` and `--share` read one use, sample uses, or print a shareable count table. `CONTRIBUTING.md` gains the rule for when a skill earns or loses a place.
- Evaluation, Claude Code with Sonnet, judged blind by Opus in both orders. On a 5-session sample world, `skill-feedback` tied no skill twice and lost once: five files are easy to read by hand. On a 208-session world it passed 3 of 3 against 1 of 3 without it and won 3 of 3 judged pairs: without it, agents found the loud recurring complaint but mostly missed the skill that only ran by name and the unused one. Cost per run $0.26 with the skill, $0.49 without.
- Eval harness: workspaces live outside the repository and user profile so a baseline cannot find the skill under test; runs that hit a usage limit, a locked workspace, or a baseline that read the skill are marked invalid and left out.
- Head-to-head against the personal skills people use most today. Each pair ran the same cases on Claude Code with Sonnet, 3 repeats, installed and left to the host (`with`) and invoked by name (`named`); Opus judged each pair blind in both orders, and a win counts only when both orders agree. The table counts wins or ties for the pack skill; 70% is the bar `CONTRIBUTING.md` sets against no skill, used here only as a reference. "Held back" pairs are those where either run's answer says a command was denied by the eval allowlist (only `python`, `git`, `ls`, `cat` shell commands), which is the same for both sides but costs more to a skill that asks for shell loops.

  | Pair (pack vs personal) | Named, all pairs | Named, held-back left out | Host decides, all pairs | Host decides, held-back left out |
  | --- | --- | --- | --- | --- |
  | `diagnose` vs `diagnosing-bugs` (6 cases) | 15/18, 83% (15 W, 0 T, 3 L) | 12/13, 92% | 12/18, 67% (11 W, 1 T, 6 L) | 12/16, 75% |
  | `simplify-code` vs `code-simplifier` (3) | 7/9, 78% (7 W, 2 L) | 6/8, 75% | 9/9 (8 W, 1 T) | 9/9 |
  | `review-change` vs `code-review` (3) | 9/9 (9 W) | 9/9 | 9/9 (8 W, 1 T) | 9/9 |
  | `shape-change` vs `grill-me` (3) | 6/9, 67% (5 W, 1 T, 3 L) | 6/9 | 6/9, 67% (4 W, 2 T, 3 L) | 6/9 |

  - `review-change` wins every pair. Both sides found the bugs; the judge preferred `review-change` for run evidence, locations, severity order and stated coverage. `code-review` loaded on its own in 3 of 9 runs, `review-change` in 9 of 9.
  - `simplify-code` wins. `code-simplifier` won 2 of 3 named pairs on `named-functions`; `simplify-code` won every pair on the scoped `current-change` and the `already-clear` case. `code-simplifier` never loaded on its own (0 of 9); `simplify-code` loaded 9 of 9.
  - `diagnose` wins by name in both counts. With the host deciding, `diagnose` wins more pairs (11 against 6, or 11 against 4), but whether it clears 70% depends on the count: 67% with every pair, 75% with held-back pairs left out. By name, the rival's 3 wins are on the flaky-test cases, where it ran wider seed sweeps; with the host deciding it also won 2 of 3 on `zero-backoff-diagnose`, often in runs where it had not loaded. `diagnose` loaded on its own in 15 of 18 runs, `diagnosing-bugs` in 8 of 18; neither loaded on the docstring near miss. Held back: 5 `diagnose` runs and 3 `diagnosing-bugs` runs, mostly `PYTHONHASHSEED=… python` commands the allowlist does not match.
  - `shape-change` against `grill-me` is not settled by these cases. `shape-change` wins more pairs, but under 70% in every count, and its lead comes from `agreed-plan`, where `grill-me` interviews instead of writing the agreed plan (3 of 3 named). On the two cases both skills claim, `grill-me` won 3 named pairs and `shape-change` 2 (1 tie); with the host deciding they split 3 and 3. `grill-me` did not load on its own for the design question (0 of 3) and then missed the four-worker fact.
  - Automated checks passed in 182 of 186 runs (failures: one `diagnosing-bugs` run that stopped to ask for a denied loop, and `grill-me` on the design question when it did not load), so these fixtures separate the skills mostly through judging. Cost per run was $0.07 to $0.11 on both sides. Each interview case is one turn (`claude -p`). Not measured: Codex, other models, the no-skill baseline for the three new suites. Personal skills tested: `~/.agents/skills/diagnosing-bugs` and `code-review`, `~/.codex/skills/code-simplifier` and `grill-me` (the standalone versions; the `~/.agents` `grill-me` only delegates to another skill).
- `skill-feedback` is a maintainers' tool.
  - It runs when named, or on a schedule the maintainer sets up with the repository named in its prompt. Implicit invocation stays off.
  - It posts only to a repository the person names, and only if the signed-in GitHub account can push to it (`gh api repos/<repo> --jq .permissions.push`). It never forks, and it no longer defaults to the skill's source repository. A maintainer's scheduled sweep can open draft PRs here; anyone else's stops at local drafts.
  - The README's team install leaves it out. A test fails if the skill regains a default destination or drops the push-access check.
  - `CONTRIBUTING.md` tells people who use the pack to report problems to the maintainers, not to open issues or PRs here.
- Open decisions from the head-to-head, tested one by one: see [docs/open-decisions.md](docs/open-decisions.md).
  - `diagnose` now pins what varies in an intermittent failure and watches the failing check fail first. Against `diagnosing-bugs`, by name, it went from 11-2-5 to 13-3-2.
  - `shape-change` no longer restates the plan mid-interview. Against `grill-me` in conversations it went from 3-0-6 to 4-1-4.
  - All three new suites beat no skill on their suite rubric. On an outcome-only rubric, `review-change` and `diagnose` do not: no skill already solves those fixtures.
  - `diagnose`'s description now covers "find out why" questions that ask for no changes. On that case it loaded in 18 of 20 runs, against 10 of 20 before.
  - `diagnose` and `review-change` scale their reports to the problem: about 20 to 25% shorter, with no loss on the suite rubric.
  - `simplify-code` matches Claude Code's `/simplify` on code. `review-change` beats `/code-review` on outcomes.
  - The harness gains no-skill baselines, `--builtin`, conversations with a simulated user, `--outcome-only` and intervals.
  - On Codex (2 repeats), by name, against no skill: `review-change` 6/6 and `simplify-code` 5/6 on the suite rubric; `shape-change` 3/5. Codex has not yet run `diagnose`.
- New eval suites with specs, cases and fixtures: `review-change` (a branch with an off-by-one that breaks an unchanged caller, a return-type change that breaks an untested caller, a correct change), `simplify-code` (nested code with edge behavior the visible tests leave open, an uncommitted change beside messy code that is out of scope, already-clear code; hidden tests pin behavior) and `shape-change` (a "grill me" plan with facts the code answers, a design choice, an agreed plan).
- Eval harness: `judge --against` compares two results files, with a per-suite rubric, hidden-test results shown to the judge, explicit ties counted as ties and `--redo-errors` for pairs the judge failed to answer; `judge` and the new `tally` print verdicts with and without allowlist-held-back pairs. Cases can put a change on a branch or leave it uncommitted, and check that paths outside the scope stay untouched. Agent and Task are allowed so skills that delegate to subagents run as they do in real sessions. Named Claude Code runs now record that the name resolved to the installed skill. An answer that discusses rate limits no longer marks a run invalid. Runs record Claude Code's permission denials.
- `diagnose` check fix: the `wrong-hypothesis` check "rejects the user's hypothesis" missed answers that reject it in other words, so it also accepts `load_config … does read`, a table row for "ignores MAX_ATTEMPTS" marked rejected, and "(guess|theory|assumption) … wrong". In the head-to-head, `diagnose` named went from 1 of 3 to 3 of 3 on that check; every other count, and every run in the earlier `diagnose` results files, is unchanged.
