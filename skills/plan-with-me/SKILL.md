---
name: plan-with-me
description: Use when someone wants to brainstorm, think through an idea, be questioned about it, choose a design or architecture, settle domain terms, or get a plan before any code is written. Offers different directions while the idea is open, then produces decisions and a plan in verifiable slices. Not for building a change that is already agreed.
---

# Plan it with the user

This skill does one thing: it works with the user to turn an open question or unsettled idea into decisions and a plan that someone can assess. Building an agreed change is a delivery task, not this one.

1. **Find what is settled.** Identify the desired outcome, current behavior, agreed constraints and the unknowns that would change the decision. Inspect the code and product evidence before asking anything. Check: each question you ask is a choice only the user can make, not a fact the repository answers.
2. **Pick the mode.**
   - A problem or goal with no idea chosen, or "let's brainstorm": open it up first, using [exploration](references/exploration.md). Offer directions, not a plan.
   - Early idea, or the user wants to be interviewed: read [exploration](references/exploration.md).
   - Interface, module boundary, shared logic, domain terms or a prototype: read [design](references/design.md).
   - A whole product to break into slices: give the slice map in [exploration](references/exploration.md), not the plan template.
   - An agreed change that needs a plan: go straight to step 3. Do not repeat discovery.
3. **Recommend the smallest complete approach.** State what changes, what stays compatible and the observation that would show success. Check: every requirement the user named is met or explicitly deferred.
4. **Sequence only when needed.** Split dependent work into a few slices that each end in a verifiable state. A small fix needs no slices.
5. **Deliver** using [the plan template](assets/plan.md). Keep confirmed decisions and open questions apart. Mid-interview, do not restate the plan: reply with what is settled in a few lines and the next question. Use the template when the user asks for the write-up or the material choices are resolved, and show it in the reply. "Write it up" does not ask for a file: offer to save one, and save it only if they say so.
6. **Offer to record a decision that must last.** When the user settles something later work could break without knowing, such as a promise, a limit or a rule the code does not show, end that reply by asking once: "Should I write down this decision and why, so later sessions know?" On a yes, write only that record, where the repository keeps its decisions or docs. Say plainly in it what a later change must not do, and add one line with that rule to the README or agent instructions, linking the record: a note nobody reads first stops nothing. Do not ask about a choice that only affects the work at hand.

## Boundaries

- Planning, design and interviews do not authorize production edits, tracker updates or implementation.
- A requested prototype authorizes only that bounded experiment.
- If implementation was already requested and the decisions are settled, carry the agreement forward and continue. Do not ask for the same approval again.
