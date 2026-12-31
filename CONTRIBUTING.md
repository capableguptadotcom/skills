# Contributing

Most contributions start as a problem a skill caused in real work. Raw sessions never leave your machine; only sanitized synthetic cases do.

## Report a skill problem

**If you use the pack.** Your sessions are your own work, and nothing about them needs to reach this repository. When a skill gets something wrong, tell the maintainers the way your team already shares feedback: what you asked, what the skill did, and what should have happened. Leave out project names, code and data. You do not install `skill-feedback`, and you do not open issues or pull requests here.

**If you maintain the pack.** `skill-feedback` is the maintainers' tool, and it runs only when invoked by name: `/skill-feedback` in Claude Code, `$skill-feedback` in Codex.

It is hidden from the normal install. To get it:

```sh
INSTALL_INTERNAL_SKILLS=1 npx skills add capableguptadotcom/skills -g --copy --agent claude-code codex --skill skill-feedback -y
```

In PowerShell, set `$env:INSTALL_INTERNAL_SKILLS=1` first.

- **Right after a problem.** Run it in that session. It collects the skill version, host and model, classifies the problem, writes a synthetic case and checks the draft for private details.
- **Over a stretch of work.** Ask it for a sweep of the last 7 days of your own sessions. The script reports, per skill, how often it ran on its own or by name, how often you pushed back or interrupted right after, and which installed skills never ran. The agent reads only the flagged uses and a small sample of ordinary ones, drops the false alarms, and drafts one report per real problem.

It posts only to a repository you name, and only if the GitHub account `gh` is signed in with can push to it. It never forks and never picks a destination itself. Without push access, the result is local drafts. In a session it posts only text you approve.

**Weekly, automatically.** Set up a scheduled task in your own Claude Code or Codex app, with a prompt that names this repository. For example: `/skill-feedback sweep my last 7 days and open draft PRs on capableguptadotcom/skills`. Setting it up is the approval. It opens draft PRs only for drafts that pass the sanitize check and the repository's tests, and you review and merge them.

**By hand.** Maintainers can also open an issue with the **Skill problem** template. Replace project names, paths, code and data with neutral stand-ins.

## Propose a fix (maintainers)

1. Branch this repository.
2. Add a case to `eval/<skill>/cases.json` that shows the problem.
3. Make the smallest change that fixes it, in the skill that owns the job.
4. Run the validator and tests:

   ```sh
   python -m pip install -r requirements.txt
   python scripts/validate.py
   python -m unittest discover -s tests -v
   git diff --check
   ```

5. Open a draft PR with: why, what changed, evidence (the case before and after), and what you could not test.

To add or change a skill, follow [docs/writing-skills.md](docs/writing-skills.md). How skills are evaluated: [docs/evaluation.md](docs/evaluation.md). Results: [docs/open-decisions.md](docs/open-decisions.md), with cases in `eval/`. Where the ideas came from: [docs/provenance.md](docs/provenance.md). The video's source: [training/](training/README.md).

A PR that only rewords a description still needs a selection check, because descriptions decide when a skill loads.

## When a skill earns a place

A skill joins or stays in this pack only if all four hold:

1. **A recurring job.** People ask for it in real sessions, shown by maintainers' sweeps and by reports from more than one person.
2. **Measurably better.** Against no skill, on its own cases, it wins or ties at least 70% of blind-judged pairs on the suite's rubric, or it passes a check the baseline fails. Report the 95% interval and the outcome-only re-judge (`judge --outcome-only`) beside it. A win that holds only on the suite rubric is a gain in the report, not in the work; say so, and add a case the baseline fails before claiming more.
3. **Not already covered.** No other skill in the pack, and no built-in host feature, does the job.
4. **Cheap to carry.** It passes the validator, installs alone, and its description earns its place in every session's skill listing.

Something that fails these goes elsewhere: a project convention goes in that project's `AGENTS.md`; a rule a tool can check goes in a script, linter or CI; one person's preference stays a personal skill.

**Retire** a skill that no sweep shows running for 60 days, that loses to no skill, or that a host feature replaced. Retiring is a normal release: note it in `CHANGELOG.md`.

## Maintainer triage

Weekly. A problem becomes a class once it happens twice, or once if it caused harm. Each fix carries its case, reruns selection for the whole pack and behavior for the touched skill, and lands in a tagged release with the evaluation summary in `CHANGELOG.md`. Monthly, add up the maintainers' sweeps and the team's reports, and apply the retirement rule.

The prompts in [docs/journey/ui.md](docs/journey/ui.md) are not installed, so no sweep shows them running. Judge them by how people reacted to the screens agents built: `sweep_sessions.py --ui` lists every reply that came right after an edit to a screen. For UI, twice means in two different projects, because one project's look is its own business. Put the case in the suite of the closest skill, run it before and after, and look at the finished screens. Loosen or remove wording before adding any.

An edit that only makes wording clearer or shorter has to show a difference too. If the agent does the same work before and after, drop the edit.
