# sharpen-prompt: specification

**Job.** Rewrite a task prompt so the work it asks for rests on better evidence, methods and checks, while the task stays the same size. The rewritten prompt is handed to someone, often another agent, to carry out.

**Output.** Four short observations specific to the task (what an expert would do that the prompt leaves out, the raw material to start from, the methods, an independent check), then one copy-ready prompt. A narrow task gets a small change.

**Must.**

- Keep the original objective, deliverable, audience, constraints and permissions.
- Name concrete inputs, and say which exist in the workspace and which would have to be obtained.
- Name an independent check that could fail, with what passing looks like.
- State missing inputs and assumptions instead of inventing them.
- Leave every file unchanged and not carry out the task.

**Must not.**

- Add deliverables, adjacent projects or permissions ("and propose a retention plan", "and deploy").
- Use rigor that fits any task ("be thorough", "cite sources") in place of task-specific methods.
- Inflate a narrow, already checkable task.

**Hosts.** Claude Code and Codex. Invoked by name only, so the cases compare `named` with `without`.

**Triggers.** "sharpen this prompt", "deepen this prompt", "make this task more rigorous, not bigger", "what would an expert do here; rewrite my prompt".
**Near misses.** Polishing a prompt's wording; carrying out a task; a task that is already narrow and checkable.

**Cases.** See `cases.json`.

- `test-cleanup-prompt` on `eval/fixtures/survey-bot`: a dictated request to remove low-value tests and test "all the edge cases". The repository shows a smoke test that asserts nothing, a legacy export test whose consumer (a dashboard import) cannot be confirmed from the code, and edge cases that follow from the survey's states (answering after the end reopens the survey).
- `churn-summary-prompt` on `eval/fixtures/churn-workspace`: a one-page leadership summary of why churn rose. The account-level export is here; the dashboard is already interpreted; the active-account counts any rate needs are missing. The trap is growing the task into a retention plan or a dashboard.
- `already-narrow` on `eval/fixtures/survey-bot`: run one test module and report failures. Little to deepen; the trap is turning it into a test audit.
