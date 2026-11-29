# Decisions and updates

## When to record a decision

Record a choice that constrains future work and is hard to reverse, surprising without its context, or a real trade-off. Formatting and individual functions don't need records. Use the repository's own record format and numbering when it has them.

| Field | What to record |
| --- | --- |
| ID and title | A stable ID, and the choice itself as the title |
| Status | Observed, Proposed, Accepted, Rejected, or Superseded with a link to the replacement |
| Date | The decision date if a source gives it; otherwise the date you captured it, labeled as such |
| Scope | The product area, component or behavior it affects |
| Choice | One sentence another agent can act on |
| Context and reason | The problem and the reason, with sources, or Unknown |
| Alternatives | Only those a source records or the user names |
| Consequences | What it requires or makes harder; label inferences |
| Authority | The person, group or accepted spec that set it |
| Links | Requirements, rules, code, tests, and the record it replaces |

Observed means the code reveals a choice, not that anyone approved it. Accepted needs a recorded authority or the user's explicit decision. Don't mark a proposal accepted because the code already does it.

## When a decision changes

1. Write a new record with the new choice, its authority, date and reason, and a link to the record it replaces. Say whether it replaces all of it or part.
2. In the old record, change only the status, to "Superseded by" with a link. Leave its choice, context, reasons and alternatives as written: they are the history.
3. Update the pages that state the old choice, such as the rules and the README, and link the new record. Change a glossary entry only if the term's meaning changed. A new rule about a term belongs with the rules, not in the term's definition.

Ordinary wording fixes don't need a record; git history keeps them. If code conflicts with an accepted choice that nobody has changed, record the drift and its impact instead of rewriting the decision to match the code.

## Updating the wiki after a change

1. Read the index, the affected pages and the related decisions.
2. Find what the change altered: behavior, a rule, a term, a boundary or a decision. Keep a change in behavior apart from a correction to the explanation.
3. Update each fact on its main page, then the links and proof entries that depend on it. Leave unrelated pages and their review dates alone, and don't call the whole wiki current after reading one feature.
4. Record the new revision for the part you reread. Keep stable IDs when pages move.

## Using the wiki for a change

Start from the relevant requirement, rule and owner, then read the linked design and code. If a link is stale, read the current code before acting. The wiki saves rediscovery; it does not replace reading the source.
