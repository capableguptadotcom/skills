# Development skills

Agent skills for everyday product engineering. Built and tested on Claude Code and Codex.

**[Development](#skills)** · **[UI](#ui)** · [Website](https://skills.capablegupta.com/)

https://github.com/user-attachments/assets/98ab6716-db0f-4100-858e-ce76a91ec5a8

## Skills

| Skill | What it does |
| --- | --- |
| [plan-with-me](skills/plan-with-me/SKILL.md) | Brainstorms with you, then turns the idea into decisions and a small, checkable plan |
| [design-with-me](skills/design-with-me/SKILL.md) | Turns a feeling, like "make it friendlier", into screens you can try, then builds the one you pick |
| [diagnose](skills/diagnose/SKILL.md) | Finds the cause of a bug and proves it |
| [review-change](skills/review-change/SKILL.md) | Reviews a change and lists problems with evidence |
| [research](skills/research/SKILL.md) | Answers a question from primary sources, with links |
| [simplify-code](skills/simplify-code/SKILL.md) | Makes code clearer without changing what it does |
| [project-wiki](skills/project-wiki/SKILL.md) | Documents what the system does, its rules and why |
| [find-bad-states](skills/find-bad-states/SKILL.md) | Finds situations your code should never get into, like paid and cancelled at once, and draws how it gets there |
| [handoff](skills/handoff/SKILL.md) | Writes a note so a new thread, another tool or another person can carry on |
| [simulate-discussion](skills/simulate-discussion/SKILL.md) | Looks at a decision through the people it affects, then helps settle it |
| [/sharpen-prompt](skills/sharpen-prompt/SKILL.md) | Rewrites a task into a stronger prompt |

Ask in your own words. If the agent misses a skill, name it with `/review-change` in Claude Code or `$review-change` in Codex, for example. `sharpen-prompt` always needs its name. [Everyday work](docs/journey/everyday-work.md) shows what to say at each stage.

[Follow a change from idea to push](docs/journey/idea-to-implementation.md) for example requests, where to start on an existing project and when to stop.

## Install

Paste this in a terminal in your project. It finds the coding agents you use and installs the skills for them. You need Node.js.

```sh
npx skills add capableguptadotcom/skills --copy -y
```

Commit the new files to share them with your team. Run it again to update.

## UI

For when you know how a screen should feel, but not how it should look. Install the UI skills, then say it in your own words: "Make this form feel friendlier."

```sh
npx skills add capableguptadotcom/skills --full-depth --skill design-with-me design-engineering choreograph gestures improve-animations pick-ui-library --copy -y
```

`design-with-me` helps you find what you want. The [design engineering skills](design-engineering/) help you build and animate it.

Without any skills, fill in the `[blanks]` and paste this:

```text
Help me design [what you're making] for [who it's for]. I hope it feels [a feeling], but I don't know what it should look like. Start with what they need to do. Then help me compare a few prototypes with the same sample data, refine one and test it. Stop after each step for my reaction. If a real screen exists, leave it alone until I ask you to build the change.
```

Or copy a prompt for one step from [the website](https://skills.capablegupta.com/ui/) or [the full workflow](docs/journey/ui.md).

## Make it your own

Fork this repo, edit any `SKILL.md`, delete what you don't need, and install from your fork.

## Credit

Most of this isn't original. The ideas come from other people's skills, posts and talks, rewritten in simpler language to fit how we work. The credit is theirs. We don't know everyone behind them, so we don't list names here.

[MIT license](LICENSE) · [Third-party notices](THIRD_PARTY_NOTICES.md)
