# How the skills are evaluated

This page maps the whole evaluation process: where cases come from, how a run works, how a skill is judged and how a decision is made. It also records where the process is weak, and the current standing of each skill. Update it whenever the process or a result changes. The detailed reasoning behind each decision stays in [open-decisions.md](open-decisions.md).

The diagram below is also in [evaluation.excalidraw](evaluation.excalidraw). Open that file in excalidraw.com or the Excalidraw editor in VS Code to edit it visually, then keep this text copy in step.

```mermaid
flowchart LR
    A["1. Cases<br/>eval/&lt;skill&gt;/cases.json<br/>from sweeps, hypotheses, rivals"] --> B["2. Run<br/>fresh git repo per run<br/>without / with / named<br/>Sonnet or Codex, 3 repeats"]
    B --> C["3. Check<br/>scripted checks on answer and diff<br/>did the skill load?<br/>invalid runs dropped"]
    C --> D["4. Judge<br/>Opus, blind A vs B, both orders<br/>suite and outcome-only rubrics<br/>Wilson 95% interval"]
    D --> E["5. Decide<br/>CONTRIBUTING rules<br/>keep / edit / retire"]
    E -. "edit the skill, rerun the same cases" .-> A
```

## The five steps

| Step | What happens | Where |
| --- | --- | --- |
| 1. Cases | Each case has a prompt, a small fixture repository, scripted checks, the truth the judge sees (`judge_truth`) and a rubric. Cases come from three places: problems found by `skill-feedback` sweeps of real sessions, a maintainer's hypothesis about a weakness, and comparisons with rival skills. | `eval/<skill>/cases.json`, `eval/<skill>/spec.md`, `eval/fixtures/` |
| 2. Run | `run_evals.py run` copies the fixture into a fresh Git repository outside this repo, with personal skills switched off. It runs each case in three conditions: **without** (nothing installed), **with** (installed, and the host decides whether to use it) and **named** (invoked by name). `--skill-path` runs a rival skill, `--builtin` runs a host's own skill. Conversation cases add a simulated user, in Claude Code only. | `scripts/run_evals.py` |
| 3. Check | Scripted checks score the answer and the diff, for example "the answer names the cause" or "no files changed". The run also records whether the skill loaded and, in Claude Code, how many subagents it started (`no_subagents` checks that; Codex runs skip the check). A run that hits its time limit is kept as a failure (`timed_out`), and the batch goes on. Each record also says what it ran on: `model_used` (the model that answered, since an alias such as `sonnet` moves), `host_version`, and `skill_hash` (the skill folder's content). A run that never reached the model is marked invalid and left out of every count, such as one that hit a usage limit, an expired sign-in or a baseline that read the skill. | `check()` and `run_error()` in `run_evals.py`; `eval/results/*.jsonl` |
| 4. Judge | `run_evals.py judge` shows Opus two answers to the same case without saying which is which, and asks for the better one. With `--both-orders`, a win counts only if both orders agree. It judges on the suite rubric, and again with `--outcome-only`, which leaves out credit for reporting style. `tally` gives wins, ties and losses with a 95% Wilson interval. | `judge()`, `wilson()` in `run_evals.py` |
| 5. Decide | The four rules in [CONTRIBUTING.md](../CONTRIBUTING.md#when-a-skill-earns-a-place): a recurring job, at least 70% wins or ties against no skill, no built-in that does the job, and cheap to carry. The decision and its numbers go into [open-decisions.md](open-decisions.md) and `CHANGELOG.md`. | |

## Does it make sense?

**The method is sound.** It has the controls a comparison like this needs:
- a baseline with no skill;
- a separate measure of whether the skill gets picked;
- blind judging in both orders, with a judge from a larger model than the one under test;
- intervals instead of single percentages;
- invalid runs kept out of the counts.

The outcome-only rubric is a good check on the process's own bias, and it has already caught one: `review-change` was winning on its report, not on what it found.

**The evidence it produces is still thin.** For most skills it cannot yet answer the main question, which is whether the skill makes the work better:

- **The fixtures are too easy.** Sonnet with no skill finds every planted defect in the `diagnose` and `review-change` fixtures. The skills then win on the suite rubric, mostly because they show evidence and say what they covered, and lose or tie on outcome-only. Only `simplify-code` shows a gain in the work itself.
- **The suite rubric comes from each skill's own spec,** so it partly rewards the skill for doing what it says. That is fair for judging the skill's job, but it is not evidence of better outcomes.
- **The samples are small.** 3 repeats of 3 to 7 cases gives 9 to 18 pairs. With 9 pairs, 7 wins spans 45 to 94%, so most results near 70% cannot say which side of the bar a skill is on.
- **One judge family.** Claude judges Claude, with no human spot checks and no judge from another model family.
- **Codex is partly covered.** Codex runs keep stopping at usage limits, so `diagnose` and the `grill-me` comparison have not run there.
- **Behavior cases are often never run.** CI runs the validator and unit tests, not agent runs, so a new case can be merged with "not yet run with an agent".
- **Cases come from one person's sessions.** Rule 1, a recurring job across more than one person, has not been tested.

**The direction.** The next gain comes from harder cases, not more runs. Build fixtures from real problems the sweeps find, where an unaided agent actually fails. Make outcome-only the headline number. Add a second judge family or human spot checks on a sample of verdicts. Run every new behavior case at least once before its PR merges.

## Current standing

From [open-decisions.md](open-decisions.md), 27 November 2026. Claude Code, Sonnet, by name, wins-ties-losses. Update a row whenever a skill is re-measured.

| Skill | vs no skill, suite rubric | vs no skill, outcome-only | vs strongest rival | Status |
| --- | --- | --- | --- | --- |
| `diagnose` | 18-0-0 | 3-4-11 (7/18) | `diagnosing-bugs`: 14-2-2 | Keep. Gain is in the report; selection fixed (18/20 loads) |
| `review-change` | 8-1-0 | 1-3-5 (4/9) | `/code-review`: 9/9 suite, 7/9 outcome-only | Keep. Gain is in the report; needs a fixture no skill fails |
| `simplify-code` | 8-1-0 | 3-6-0 (9/9) | `/simplify`: 9/9 suite, 1-7-1 outcome-only | Keep: the only gain in the work itself; same code as `/simplify` in Claude Code |
| `plan-with-me` | 7-0-2 single turn; 5-0-4 in conversations | no outcome rubric | `grill-me`: 4-1-4 in conversations | Open: neither interview skill clears 70% against no skill |

The other suites (`develop`, `find-bad-states`, `project-wiki`, `sharpen-prompt`, `blast-radius`, `statechart-everystate`, `typescript-best-practices`, `unslop`, `skill-feedback`) have cases and results files but no decision recorded yet. Add a row when one is made.

## Legacy files

`docs/forward-testing.md`, `eval/prompts.json`, `eval/rubric.json` and `eval/forward-observations.json` record the first single-run smoke tests, under the pack's earlier `kp-*` skill names. `run_evals.py` does not use them. Treat them as history, not as part of the current process.

## Updating this page

- After a judged run that changes a decision, update the row in **Current standing** and the decision in `open-decisions.md`.
- When the harness changes (a new condition, check type or rubric), update the step table, the Mermaid block and `evaluation.excalidraw` together.
- When a weakness is fixed, move it out of **Does it make sense?** and say what fixed it.
