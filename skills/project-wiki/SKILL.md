---
name: project-wiki
description: Writes or updates a project wiki - pages in the repository that explain what the system does, its terms, the rules a change must not break and where each is enforced, and why decisions were made, marking what is unknown. Use to document a repo, record a decision, update the docs after a change, or answer why the code does something, even a quick question. Not for routine code edits.
---

# Write or update a project wiki

A project wiki tells the next engineer or agent what the system does, why, and what a change must not break. It lives in the repository next to the code it describes, so a change and its documentation land in the same diff.

1. **Pick the job and the place.**
   - *Create:* a few pages in the folder the repository already uses for docs, or `docs/wiki/` if it has none.
   - *Update:* the pages a change made wrong, and nothing else.
   - *One question*, such as why the code does something: answer it in the reply and write no files. Look for the reason in the decision records and docs, not only the code, and say it is unknown if none of them gives it.

   Reuse what exists. An existing glossary (such as `CONTEXT.md`), decision records (such as `docs/adr/`) and specs stay where they are, and the wiki links to them. *Done when* you can name the files you will create or change, and none duplicates an existing doc.
2. **Read before writing.** Read the repository instructions, the README, existing docs and decisions, and the build files. Find the entry points and the code that owns state. Follow one real flow from input through state changes to output, with its failure paths and tests. Note the revision (`git rev-parse --short HEAD`) and any uncommitted changes. In a large repository, say which part you read. *Done when* you can trace that flow by file and function.
3. **Write each fact once, on the page it belongs to.** [The page guide](references/page-guide.md) says what goes where. Skip a page that would be empty. Don't hand-write counts or full file lists that the next commit will make wrong; link the directory instead. *Done when* every page answers a question a new reader would ask.
4. **Mark what is known.**
   - A rule holds only where code enforces it. Name its owner, its enforcement point (file and function) and its proof (a test, and whether you read or ran it).
   - A rule that a document states but no code enforces is a gap. Record it as one, and keep the documented rule unless the user changes it.
   - Give a reason, goal, threshold, owner, date or approval only where a source states it. Otherwise write *Unknown*.
   - Where the difference matters, label a claim Observed (a source says it), Inferred (the evidence suggests it), Proposed (not accepted) or Unknown.

   *Done when* every reason and rule points to its source or says Unknown.
5. **Keep decisions as history.** Follow [the decision and update guide](references/decisions-and-updates.md). When a choice changes, write a new record that links the one it replaces, mark the old one superseded, and leave its choice and reasons as written. Record the authority and date a source or the user gives, and invent none. *Done when* no accepted record's decision or reasons were rewritten.
6. **Check and report.** Make sure local links resolve and every path you cite exists. Reread the core flow against the code. Report the pages created or changed, the revision, the open questions, and that runtime behavior was not tested. *Done when* each link and path has been checked.

Change documentation only. Code, dependencies, deploys, `AGENTS.md` rules and scheduled upkeep need the user's request.
