# From an idea to a pushed change

Start with the outcome you need. You can enter at any step and stop there. The examples follow a platform where operators need to know whether an agent running on a customer's machine is still reachable.

| What you need now | Where to start | A useful stopping point |
| --- | --- | --- |
| Decide whether to build | `plan-with-me` | A decision, a smaller experiment or a reason to stop |
| Settle a technical fact | `research` | Evidence for the installed version and the limits of that evidence |
| Break down a product | `plan-with-me` | A short list of usable slices ordered by risk |
| Build an agreed slice | Ask the coding agent directly | A focused change and evidence for the agreed behavior |
| Understand existing behavior | `project-wiki` for rationale, `find-bad-states` for transitions, `diagnose` for a failure | An answer with evidence and explicit gaps |
| Review or simplify | `review-change` for assessment, `simplify-code` for behavior-preserving edits | Findings or a verified cleanup, as requested |
| Commit or push | Ask the coding agent directly | A local commit or a confirmed remote revision, as requested |

## A new product

> Operators keep discovering disconnected agents too late. Help me decide what to build. Ask one question at a time.

Start by identifying the operator, what they do today and how late is too late. Check what a missed heartbeat can actually tell them. A network partition can look like a stopped process. If that distinction matters, agree on what the product can honestly say before choosing a protocol.

Use `research` when a fact blocks the choice. For example, ask which connection types the installed runtime supports. When the choice affects people differently, ask for their perspectives. `simulate-discussion` can help weigh the trade-off. Simulated agreement supplies no evidence about what customers want.

> Break this product into usable slices, riskiest first. Give one line on what each proves. Leave detailed planning for later.

A first slice might register one agent, receive a heartbeat and show its last contact to an operator. A second might test whether a remote command can get through an outbound-only connection. Change the order when the first experiment changes what you know.

> Plan only the first slice. Save it to `docs/plans/register-agent.md`. Include the case where an agent registers but never sends a heartbeat.

Agree on the observable result. A registered agent that never reported must not appear online. A first heartbeat should show a last-contact time. Leave remote commands out. Keep the plan in the reply when no file is needed.

When a choice makes a lasting promise, `plan-with-me` can offer to record it. Agree on the record and where to link the rule so a new session will see it. A session handoff serves a different purpose.

## An existing project

Choose the shortest route that fits the question.

- **Missing context.** “Why do we mark an agent stale after five minutes?” Look for an accepted decision. If only the threshold is visible in code, say that the reason is unknown. Ask for a wiki when you need lasting documentation. Separate proposed rules from enforced ones.
- **Unclear lifecycle.** “Map the implemented status transitions. What if an older heartbeat arrives after a newer one?” Trace the actual writers, guards and order of events. Link the resulting map from the wiki if requested. Keep a proposed future model in the design until code exists.
- **Concrete failure.** “An older heartbeat moved last contact backwards. Find out why. No edits.” Reproduce the event order and identify the failing boundary. A later request to fix it should reuse that reproduction.
- **Settled feature.** “Implement the agreed stale threshold and update its tests.” Read the existing decision and go directly to the change. A one-line correction rarely needs a planning interview.

## Build and verify one slice

> Build the first unfinished slice of `docs/plans/register-agent.md`. Prove it, mark that slice done if it passes, then stop.

Check the latest correction to the plan and what already exists. Exercise the promised behavior through its real boundary. A successful registration response alone cannot show that the operator sees the right status. Check the never-reported case and the first heartbeat. If persistence was promised, read the record after a restart. If a required check cannot run, say what remains unknown.

For a bug, first demonstrate a check that catches the old behavior when practical. After a repair, repeat it and the relevant regression checks. Update the affected decision or wiki page when documentation is part of the task. Preserve the earlier reasoning when a decision is superseded.

If work pauses, ask for a handoff note for the next thread. Giving another agent a task now is a different request. Include the latest decision, revision, pending changes, checks and one next action. On resume, recheck anything that might have changed. To prepare a standalone task for someone else, `$sharpen-prompt` or `/sharpen-prompt` rewrites it without starting the work.

## Review the right changes

> Review only the committed branch since it split from main. Check the plan and the rule about agents that have never reported. Leave local edits alone.

For an uncommitted slice ask for local changes instead. Name a commit when only that commit matters. If you want repairs, say so. After any edit, rerun affected checks and confirm that the reviewed revision still matches what you intend to publish.

## Commit and push

“Is this ready to push?” ends with an assessment. Choose the action you intend.

| Request | What to verify |
| --- | --- |
| “Commit only the registration change.” | Inspect the staged diff, preserve unrelated work and report the new local commit. |
| “Push the reviewed commit to the existing topic branch.” | Confirm destination, outgoing commits and the reviewed revision. Leave unrelated edits alone. Check the remote branch points at the intended commit. |
| “Open a draft PR against main.” | Confirm base and head, describe checks and gaps and return the draft link. Leave merging and deploying for separate requests. |

If the remote has advanced or the connection drops during push, inspect remote state before retrying. Report a rejection or an unconfirmed result accurately. Missing upstream tracking alone tells you nothing about whether a branch has been published.

For the evidence behind keeping implementation with the coding agent and adding product slicing to `plan-with-me`, see [the experiments in parts 9 and 10](../open-decisions.md).
