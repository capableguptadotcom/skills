# New project from nothing: what to look at

Real headless Claude Code runs (Claude Code 2.1.332, model claude-opus-5-5) in `sandboxes/agentboard`, with the pack installed from `main` by `npx skills add capableguptadotcom/skills --copy --agent claude-code codex -y` (it worked; log in `raw/00-install.clean.txt`), plus `project-wiki` copied from the `skill/project-wiki` branch. Every step is in `capture.json`; raw streams are in `raw/` (local only). Total: 25 entries, $7.52, about 37 minutes of agent time.

Each run happened once. Where a run went wrong it is kept and logged, and any redo sits next to it. Nothing here measures the skills. The one baseline (step 11) is a smoke test.

## Teachable moments

1. **The agent questions the idea before designing it** (01b, shape-change)
   > A hung agent usually still has a running process, and a heartbeat sent from a background thread keeps arriving while the main loop is stuck.

   Why it matters: the owner's own incident story was turned into a check on the first design. Explore is where you find out that the obvious solution would not have caught the bug that started the project.

2. **A scope limit gets written down, not hidden** (01c, then 01d)
   > One thing about those choices, said once so it's on record: **v1 would not have caught last month's incident.**

   Why it matters: the owner chose a smaller v1, and the agent recorded the cost as a "Known gap" that every later doc repeats. Deciding to cut scope is fine. Selling v1 as the fix is the mistake this prevents.

3. **It finds a trap in a decision the owner just agreed to** (01d)
   > With the counter rule as agreed, every report it sends after that is ignored and the agent looks stale forever.

   Why it matters: a sequence counter sounded right until a restart reset it. Ask the agent to find the case that breaks each rule before you build it.

4. **Contradictions between answers get caught** (01e, then again in 04)
   > **The conflict:** the agents run on customer hosts. If the whole server is reachable only from our network, their reports can't arrive.

   Why it matters: a busy owner gave two answers that could not both hold. The slice map (04) found a second one: the users are customer ops engineers, but the board is internal only.

5. **Research separates evidence from inference** (02, research)
   > "Usually" is my inference from these seven systems, not a survey.

   Why it matters: it cited each system's own docs and flagged a version conflict (KEP says 40 s, current docs say 50 s). Look for what the answer says it does *not* know.

6. **The simulated discussion found the best idea of the run, and then it was lost** (03, simulate-discussion, then 07-2)
   > The question that matters isn't push or pull. It's *where the signal is sent from*.

   Why it matters, failure included: "send heartbeats from the work loop" would narrow the known gap. Nobody saved the discussion to the repo, and the sample agent built in 07-2 reports from a `setInterval` timer, the exact pattern it warned against. In the same way, ADR-0001 in the wiki (05) says "Alternatives: None recorded" because the research answer was never saved. **If an answer matters, save it as a file.**

7. **Slices go end to end, not layer by layer** (04, shape-change)
   > Those slices were layers (registration, reporting, state, dashboard), and none of them was usable until the last one landed.

   Why it matters: the agent rejected its own earlier layered plan. Each slice now ends in something a person can see working, riskiest first.

8. **The wiki says what isn't enforced yet** (05, project-wiki)
   > At revision `5272732` **no code exists, so every rule below is a gap: decided but not enforced and not proven.**

   Why it matters: 11 invariants, each with a source and the slice meant to enforce it. A rule counts as true only when code and a test enforce it. Point out the honest "Unknown" dates as well.

9. **Prove the test can fail** (07-1 and 07-2, develop)
   > Because everything passed on the first run, I also broke the code five ways on purpose ... Each break failed the test that covers it, and the original code was restored.

   > I wrote them first and confirmed all 5 failed (the routes returned 404) before adding any code.

   Why it matters: a green test you never saw fail is weak evidence. In 07-3 the deliberate break made the suite *hang* instead of fail, and the agent fixed the tests. Also show the honest admission in 07-1: "I built with the two 'Proposed, to confirm before building' choices without asking you." Develop disclosed the shortcut but still took it.

10. **Diagnose before fixing, then write a failing test before the fix** (08a, diagnose; 08b)
    > **Why tests didn't catch it:** All 19 tests pass. They build their own clock instead of using the one in `main.ts`, so this change is invisible to them.

    > The new test fails on the seconds-based clock for the right reason: the agent shows "live" at 30 s when it should be "stale". Now the fix:

    Why it matters: it changed nothing until asked. When asked, it moved the buggy clock where a test could reach it, watched that test fail, fixed the clock, and then checked the running app (stale at 35 s). **Caveat for the video:** the bug was planted, and 08a's first command was `git show` on the commit labelled "Plant demo bug", so it was pointed straight at the cause. The supplementary run 08c, with no history, found the same cause from the code and also a second symptom on the dashboard. Neither run started the full server before diagnosing. They reproduced the bug with a script against the real functions.

11. **Review finds a real bug that 20 green tests miss** (09, review-change)
    > A report can be accepted while the agent stays stale or offline. `handleReport` copies the agent's state before it waits for the request body, then decides whether to set the agent live from that old copy.

    Why it matters: nobody planted this one. The review reproduced it with a timed script (headers at +29 s, tick at +30 s, body at +30.5 s) and also caught that the plan's required wiki update was skipped. It edited nothing. It is still unfixed in the sandbox.

12. **A handoff from a fresh session only knows the repository** (10a, handoff)
    > This session had no earlier conversation to draw on, so the objective comes from the commits and docs, not from anything the user said.

    Why it matters: the script ran `/handoff` in a new session, so the note missed the review's P1 race. Run `/handoff` at the end of the session that did the work.

## With vs without the skill, one step only (step 11)

Same prompt as 06a, same repository state at `b72febb`, with `.claude/skills`, `.agents/skills` and `skills-lock.json` removed and `--disable-slash-commands` set.
- **Attempt 1 (11a) was invalid.** My setup leaked: the agent read a commit named "Remove skills (baseline, no pack)" and refused to restore the template. It is kept and logged.
- **Attempt 2 (11b, 11c)** ran on a fresh, single-commit copy. Without a template, the agent first stopped to ask for one, and found the same scope ambiguity as the skill run. Given the same owner answers, it wrote a good plan of 187 lines. It had the same two-listener design and the same fake-clock boundary tests.
- **Differences:** the skill run had 3 end-to-end slices, each with its own "Done when". The baseline had 9 build steps and one "Done when" section. The skill run asked the owner three more questions and got "never reported" for an agent that never reported. The baseline decided on its own to show such an agent as "offline".
- **Fair claim:** the template adds structure and owner questions. On this one step it did not produce a dramatically better plan. Don't claim more than that.

## Surprises and problems

- `skill_loaded` comes only from Skill tool calls. `/simulate-discussion` and `/handoff` were expanded by the CLI, so they show `[]` even though the skills ran (see `skill_via_slash_command`).
- "Fix it." loaded `develop`, not `diagnose`.
- The research step used 4 subagent (Agent) calls although `Agent` was not in `--allowedTools`. It was not denied.
- `PowerShell` calls were denied in 07-2 and 07-3 (it was not in the allowed list). The agent worked around them.
- Sessions left processes running twice: a sample agent after 07-3, and a server on :18080/:18081 after 08b. I killed both.
- Plan 06a proposed Python/FastAPI without asking about the stack. The owner overrode it in 06b.
- The user's own global skills were visible in every session (for example `code-review`, `simplify`, `deep-research`, and an internal maintainer skill). No step picked one of them over a pack skill.
- Owner answers outside the script, logged here: the incident story ("a customer's agent hung for most of a day"); no alerts in v1; a run ID resets the counter; "we host the board, internal-only"; "our staff watch the board in v1"; an optional display name; latest status only; delete revokes the token. The human, not an agent, wrote the network-split confirmation into `docs/decisions.md`.
