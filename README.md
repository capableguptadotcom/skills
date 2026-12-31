# Development skills

Agent skills for everyday product engineering. They work the same in Claude Code and Codex.

> Most of the ideas here are not ours. We collected them from many people and rewrote them in simpler language. See [Credit](#credit).

## Watch

New here? This 9-minute video shows why software goes wrong when an agent writes the code, and five habits that prevent it. [Download in 1080p](https://github.com/capableguptadotcom/skills/releases/tag/training-video-v2).

https://github.com/user-attachments/assets/98ab6716-db0f-4100-858e-ce76a91ec5a8

## Skills

Ask as usual and the agent picks the skill. The ones that start with `/` run only when you type them; in Codex, use `$` instead of `/`.

| Skill | Try saying | What you get |
| --- | --- | --- |
| [shape-change](skills/shape-change/SKILL.md) | "I have an idea for a booking app. Grill me before we build it." | Decisions and a plan in small, checkable steps, before any code |
| [diagnose](skills/diagnose/SKILL.md) | "Checkout fails for some customers. Why?" | The cause of a bug, backed by a reproduction |
| [review-change](skills/review-change/SKILL.md) | "Review my branch before I open the PR." | Findings with evidence, no edits |
| [research](skills/research/SKILL.md) | "Which Postgres versions support `MERGE`?" | A cited answer from primary sources |
| [simplify-code](skills/simplify-code/SKILL.md) | "This function is hard to read. Clean it up." | Clearer code with the same behavior |
| [project-wiki](skills/project-wiki/SKILL.md) | "Document how billing works in this repo." | Docs that say what the system does, the rules a change must not break, and why |
| [map-states](skills/map-states/SKILL.md) | "Draw the order lifecycle as a state diagram." | A diagram from the code, with invalid states, races and lost updates flagged |
| [handoff](skills/handoff/SKILL.md) | `/handoff` | A note for the next session |
| [simulate-discussion](skills/simulate-discussion/SKILL.md) | `/simulate-discussion` Should we build search or buy it? | Opposing views on a decision, and what would settle it |
| [deepen-prompt](skills/deepen-prompt/SKILL.md) | `/deepen-prompt` Compare our two search engines. | The same task rewritten with better evidence and a check that could fail |

## Install

In your project's root folder:

```sh
npx skills add capableguptadotcom/skills --copy --agent claude-code codex -y
```

Commit `.claude/skills/`, `.agents/skills/` and `skills-lock.json`, and your team gets the skills with `git pull`. To install only for yourself, across all projects, add `-g`.

To update, run the same command again. Don't use `npx skills update`: it replaces the files with links that work only on your machine.

## Make it your own

Fork this repository, change any `skills/<name>/SKILL.md` to match how you work, and install from your fork:

```sh
npx skills add <your-username>/skills --copy --agent claude-code codex -y
```

Each skill stands alone, so keep the ones you like and delete the rest. If you already have a skill that does the same job, remove one of them so the agent doesn't have to choose.

## Contribute

Did a skill get something wrong? Tell the maintainers what you asked, what it did and what should have happened. Leave out project names, code and data. Please don't open issues or pull requests here; for your own changes, use a fork.

Maintainers: see [CONTRIBUTING.md](CONTRIBUTING.md).

## Credit

These skills come from all over the place: other people's skills, posts, talks and habits. We picked what helped us, rewrote it in simpler language and fitted it to our daily work. If something here looks familiar, it probably started with someone else, and the credit is theirs.

We don't know everyone an idea passed through, so we don't list names here: any list would leave someone out. The license notices we do have are in [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md).

Free to use under the [MIT license](LICENSE). If you share your own version, keep the license and those notices with it.
