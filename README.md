# Development skills

Agent skills for everyday product engineering. They work the same in Claude Code and Codex.

[![Watch the training video: five habits for building software with an agent, 9 min](training/thumbnail.png)](https://github.com/capableguptadotcom/skills/releases/tag/training-video-v2)

**New to the pack? Start with the [9-minute training video](https://github.com/capableguptadotcom/skills/releases/tag/training-video-v2).** It shows why software goes wrong when an agent writes the code, and five habits that prevent it, using real sessions. Source: [training/](training/README.md).

| Skill | Runs | What you get |
| --- | --- | --- |
| [shape-change](skills/shape-change/SKILL.md) | automatically | Decisions and a plan in small, checkable steps, before any code |
| [diagnose](skills/diagnose/SKILL.md) | automatically | The cause of a bug, backed by a reproduction |
| [review-change](skills/review-change/SKILL.md) | automatically | Findings with evidence, no edits |
| [research](skills/research/SKILL.md) | automatically | A cited answer from primary sources |
| [simplify-code](skills/simplify-code/SKILL.md) | automatically | Clearer code with the same behavior |
| [project-wiki](skills/project-wiki/SKILL.md) | automatically | Docs that say what the system does, the rules a change must not break, and why |
| [map-states](skills/map-states/SKILL.md) | automatically | State diagrams of the code's implicit state machines, with invalid states, races and lost updates flagged |
| [handoff](skills/handoff/SKILL.md) | by name | A note for the next session |
| [simulate-discussion](skills/simulate-discussion/SKILL.md) | by name | Opposing views on a decision, and what would settle it |
| [deepen-prompt](skills/deepen-prompt/SKILL.md) | by name | The same task rewritten with better evidence and a check that could fail |

"Automatically" means you just ask and the agent picks the skill. To run one by name, type `/diagnose` in Claude Code or `$diagnose` in Codex.

## Examples

| You type | What happens |
| --- | --- |
| "Plan adding SMS notifications before we build anything. Grill me." | `shape-change` reads the code, then asks one question at a time, each with a recommended answer. It writes the plan when you're done. |
| "`test_retry` fails about one run in five. Why?" | `diagnose` pins the seed until the test fails every time, rules out the other causes, and reports the one that's left. It changes nothing unless you ask for a fix. |
| "Review my branch before I open the PR." | `review-change` reads the diff, its callers and its tests, and lists findings with location and evidence, plus what it could not check. It edits nothing. |
| "This function is hard to read. Clean it up." | `simplify-code` rewrites only that code, keeps its behavior, and runs the checks that would catch a change. |
| "Which Postgres versions support `MERGE`?" | `research` checks your installed version first, then answers from the sources that own the answer, with links. |
| "Find implicit state machines in this codebase and flag invalid states, races or lost updates." | `map-states` finds where the code keeps state, draws each machine as a state diagram with every transition tied to its line, and ranks what should not happen, each with the sequence of events that reaches it. It says which machines are correct and edits nothing. |
| "Update the docs for this change." | `project-wiki` fixes the pages the change made wrong. A reversed decision gets a new record that links the old one, which stays as written. Asked why the code does something, it answers from the decision records and writes nothing. |
| `/handoff` | Writes a note so the next session can pick up where this one stopped. |
| `/simulate-discussion should we split the billing service?` | Argues the case from several viewpoints, then names the evidence that would settle it. |
| `/deepen-prompt` followed by a task | Looks at what the task names, says what an expert would add, the raw material to start from, the methods and a check that could fail, then rewrites the task at the same size. It doesn't do the task. |

## Install

In your project's root folder:

```sh
npx skills add capableguptadotcom/skills --copy --agent claude-code codex -y
```

Commit `.claude/skills/`, `.agents/skills/` and `skills-lock.json`; teammates get the skills with `git pull`.

- `--copy` stores real files. Without it you get links to your own machine, which break for everyone else.
- `--agent claude-code codex` installs for these two tools only.
- Add `-g` to install for yourself across all projects (no commit).

## Update

Rerun the install command and commit the result in a PR. Don't use `npx skills update`: it turns the copies back into links. Nothing updates on its own.

Remove any personal skill that does the same job (your own `code-review` or `grill-me`, say), so the agent doesn't have to pick between two.

## Report a problem

Tell the maintainers what you asked, what the skill did and what should have happened. Leave out project names, code and data. Please don't open issues or pull requests here.

## Maintain

Maintainers also install `skill-feedback`, which turns problems from their own sessions into reports and draft PRs. It is hidden from the normal install. It runs only by name or on a schedule you set up, and posts only to a repository you name and can push to.

```sh
INSTALL_INTERNAL_SKILLS=1 npx skills add capableguptadotcom/skills -g --copy --agent claude-code codex --skill skill-feedback -y
```

In PowerShell, set `$env:INSTALL_INTERNAL_SKILLS=1` first. See [CONTRIBUTING.md](CONTRIBUTING.md).

To add or change a skill, follow [docs/writing-skills.md](docs/writing-skills.md). Before publishing:

```sh
python -m pip install -r requirements.txt
python scripts/validate.py
python -m unittest discover -s tests -v
git diff --check
```

Evaluation results: [docs/open-decisions.md](docs/open-decisions.md), cases in `eval/`. Sources: [provenance](docs/provenance.md), [third-party notices](THIRD_PARTY_NOTICES.md). License: MIT.
