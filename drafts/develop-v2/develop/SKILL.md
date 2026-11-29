---
name: develop
description: Use to build the next slice of an agreed plan, including in a later session - "do the next slice", "continue the plan". Builds one slice, proves it with a check that fails on the old code, marks it done in the plan file, and stops. Not for writing a plan, a review or a diagnosis.
---

# Build the next slice

This skill does one thing: it builds the next unfinished slice of a plan, proves it, records it in the plan and stops.

1. **Find the slice.** From the repository root, run this skill's `scripts/plan_state.py` (add `--plan PATH` if it lists several plans). It prints the decisions, the slices already done, the next slice and the later ones. With no plan, build the agreed change as one slice. Check: you can name the one slice you will build and its done-when check.
2. **Apply what bears on this slice.** Decisions and corrections recorded after earlier slices bind this slice only where they concern it. A correction about a later slice stays in the plan for that slice; do not build it now.
3. **Watch the check fail first.** Write the slice's done-when check and run it on the current code. It must fail on an assertion that expresses the missing behavior, not on an import error. For UI, persistence, performance or a bug fix, choose the evidence in [testing](references/testing.md).
4. **Build the least that passes it,** using what the project already has. Run the whole suite.
5. **Mark it done:** `scripts/plan_state.py done N --evidence "<failed before because ..., passes now; suite passes>"`. Check: the script prints the slice as done and the next slice unchanged.
6. **Stop.** Report in a few lines: the slice, the evidence, and the next slice. Do not start it.

## Boundaries

- A request for a plan is not this skill's job. Edit no files and save no plan file unless asked.
- One slice per request, unless the user asks for more.
- Commits, pushes and deployment follow the task's existing authorization.
