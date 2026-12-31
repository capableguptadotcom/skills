# Development skills

Agent skills for everyday product engineering. Built and tested on Claude Code and Codex.

https://github.com/user-attachments/assets/98ab6716-db0f-4100-858e-ce76a91ec5a8

## Skills

| Skill | What it does |
| --- | --- |
| [plan-with-me](skills/plan-with-me/SKILL.md) | Brainstorms with you, then turns the idea into decisions and a small, checkable plan |
| [diagnose](skills/diagnose/SKILL.md) | Finds the cause of a bug and proves it |
| [review-change](skills/review-change/SKILL.md) | Reviews a change and lists problems with evidence |
| [research](skills/research/SKILL.md) | Answers a question from primary sources, with links |
| [simplify-code](skills/simplify-code/SKILL.md) | Makes code clearer without changing what it does |
| [project-wiki](skills/project-wiki/SKILL.md) | Documents what the system does, its rules and why |
| [find-bad-states](skills/find-bad-states/SKILL.md) | Finds situations your code should never get into, like paid and cancelled at once, and draws how it gets there |
| [handoff](skills/handoff/SKILL.md) | Writes a note so a new thread, another tool or another person can carry on |
| [simulate-discussion](skills/simulate-discussion/SKILL.md) | Looks at a decision through the people it affects, then helps settle it |
| [/sharpen-prompt](skills/sharpen-prompt/SKILL.md) | Rewrites a task into a stronger prompt |

Just ask, and the agent picks the skill. The ones with a `/` run only when you type them (`$` in Codex).

[Follow a change from idea to push](docs/journey/idea-to-implementation.md) for example requests, where to start on an existing project and when to stop.

## Install

Paste this in a terminal in your project. It finds the coding agents you use and installs the skills for them. You need Node.js.

```sh
npx skills add capableguptadotcom/skills --copy -y
```

Commit the new files to share them with your team. Run it again to update.

## Make it your own

Fork this repo, edit any `SKILL.md`, delete what you don't need, and install from your fork.

## Credit

Most of this isn't original. The ideas come from other people's skills, posts and talks, rewritten in simpler language to fit how we work. The credit is theirs. We don't know everyone behind them, so we don't list names here.

[MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
