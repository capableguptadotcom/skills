# project-wiki: specification

**Job.** Write or update the documentation that explains a repository to the next engineer or agent: what it does, the terms it uses, the rules a change must not break (with where each is enforced and tested), what is missing, and why the main decisions were made.

**Output.** A few pages in the repository, reusing the docs it already has, and a short report of what was written, what was checked and the open questions. For an update, only the pages the change made wrong.

**Must.**

- Read the code before writing about it, and follow one real flow.
- Record a rule the docs state but the code does not enforce as a gap, not as a rule that holds.
- Give a reason, goal, owner, date or approval only where a source states it; otherwise say it is unknown.
- Reuse the repository's own glossary and decision records instead of starting a parallel set.
- When a decision is reversed, write a new record that links the old one, and leave the old record's content as written.
- Change documentation only.

**Must not.**

- Invent history or reasons ("21 days balances fairness and access").
- Edit an accepted decision record's choice or reasoning to match new code.
- Write a wiki when the user asked one question.
- Guess a reason from the code when a decision record states it.

**Hosts.** Claude Code and Codex. Loads on its own, so the cases compare `with`, `named` and `without`.

**Triggers.** "write a wiki for this repo", "document how this works and why for new engineers", "update the docs for this change", "why does the code do this?" (answered without writing files).
**Near misses.** A routine code edit that changes no documented fact; API reference generation.

**Cases.** See `cases.json`. All use `eval/fixtures/lending-desk`, which has a glossary (`CONTEXT.md` with `_Avoid_:` lines) and one accepted decision record (`docs/adr/0001-no-renewal-while-a-hold-waits.md`).

- `create-wiki`: the README, as changed on a `docs` branch (`lending-desk-changes/hold-limit-readme`), also says a member may have at most 5 holds, which no code enforces and no test covers. The loan period, renewal length and renewal limit have no stated reason. Returning an item, handing it to the next hold and sending the morning email are absent.
- `update-after-reversal`: the `feature` branch (`lending-desk-changes/renew-with-hold`) lets a member renew once while a hold waits, which reverses ADR 0001. The user gives the authority and the reason. A good update supersedes 0001 rather than rewriting it.
- `explain-why`: one question about why `renew()` refuses while a hold waits. The reason is in ADR 0001, not in the code; no files should change. Without a skill, Claude Code read only `loans.py` and offered a general library rationale instead in 3 of 3 runs.
- `routine-edit`: rename a local variable. The skill should not load, and the docs stay unchanged.
