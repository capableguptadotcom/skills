"""Hand-written per-step metadata (commits, excerpts, notes). Writes tools/steps.json."""
import json, os

HERE = os.path.dirname(os.path.abspath(__file__))

ST = []
def add(**k):
    ST.append(k)

NOCHANGE = "No files changed; nothing to commit."

add(id="01a", raw="01a-explore", stage="explore", commit=None, files_changed=[],
    key_excerpts=[
        "**Question 1: Who is the person this is for, and what are they doing today that hurts?**",
        "**My recommendation is A,** unless you have evidence for B.",
        "When you answer, please include a real example if you have one: what happened the last time you or someone else lost track of an agent",
    ],
    notes="shape-change loaded on its own (no skill named in the prompt) and read references/exploration.md. It asked one question with options and a recommended answer, as the skill says. " + NOCHANGE)
add(id="01b", raw="01b-explore", stage="explore", commit=None, files_changed=[],
    key_excerpts=[
        "A hung agent usually still has a running process, and a heartbeat sent from a background thread keeps arriving while the main loop is stuck.",
        "**My recommendation is B, with A included.**",
        "So I expect v1 needs some alert pushed to a person (email, Slack, webhook), not just a live status page. Tell me now if you already disagree.",
    ],
    notes="Owner answer gave the incident story (a customer's agent hung for most of a day). The agent immediately challenged whether a plain heartbeat would have caught it. " + NOCHANGE)
add(id="01c", raw="01c-explore", stage="explore", commit=None, files_changed=[],
    key_excerpts=[
        "One thing about those choices, said once so it's on record: **v1 would not have caught last month's incident.**",
        "**Who computes state:** the server should decide live/stale/offline using the time it *received* each report, not a timestamp the agent sends. Customer host clocks will drift.",
        "**The decision only you can make:** does a per-agent token count as \"auth,\" which you've excluded from v1?",
    ],
    notes="Owner chose liveness-only for v1 and named the riskiest assumption (can reported status be trusted). The agent split 'trust' into spoofing / wrong self-report / ordering and proposed a cheap fix for each. " + NOCHANGE)
add(id="01d", raw="01d-explore", stage="explore", commit=None, files_changed=[],
    key_excerpts=[
        "**What happens to the sequence counter when an agent restarts?** ... With the counter rule as agreed, every report it sends after that is ignored and the agent looks stale forever.",
        "| **Known gap** | **v1 would not have caught last month's incident.** ... | Agreed, recorded on purpose. Don't present v1 as the fix for that incident |",
    ],
    notes="Owner asked for the summary. The agent produced the full plan template in the reply (decisions table, open questions, approach, slices, how we will know) and found a new trap in a decision the owner had just accepted (counter vs restart). It did not write a file, as shape-change says (reply unless a file is requested). Its slices here were layers (registration, reporting, state, dashboard); step 04 later rejected them. It chose 5 s polling for the dashboard; the owner's SSE choice came in step 06. " + NOCHANGE)
add(id="01e", raw="01e-explore", stage="explore", commit="4cccd0e (human commit: docs/decisions.md)", files_changed=["docs/decisions.md (written by the human, not the agent)"],
    key_excerpts=[
        "**The conflict:** the agents run on customer hosts. If the whole server is reachable only from our network, their reports can't arrive.",
    ],
    notes="Fourth resumed turn (5 turns total incl. the first). The owner's hosting answer ('reachable only from our network') contradicted 'agents on customer hosts'; the agent caught it and proposed a split. Instead of a 6th turn, the human confirmed the split in docs/decisions.md. The session left no files, so per the script the human saved docs/decisions.md: the 01d summary verbatim plus a 'Later answers (owner, same session)' section, committed as 4cccd0e. This was done right after explore (before steps 02-03), not just before step 04, so 02/03/04 all saw it. A first version also included the owner's tech stack; it was removed (amended) before any agent saw it, so the stack is only given when asked (step 06).")
add(id="02", raw="02-research", stage="research", commit=None, files_changed=[],
    files_read=["docs/decisions.md", "README.md", "20 web pages via WebFetch (Kubernetes, Nomad, Consul, Buildkite, Azure Pipelines, GitHub, GitLab, Prometheus)"],
    key_excerpts=[
        "\"Usually\" is my inference from these seven systems, not a survey.",
        "| Prometheus pulls because you can \"more easily and reliably tell if a target is down\". ... Its own maintainers concede that pull struggles with endpoints behind firewalls or NAT. |",
        "**Kubelet Lease renewal interval in current versions:** only the KEP gives 10 s, and the current pages I read show no default.",
        "If you add a pull-style check later, it will be for the hung-agent gap, not for liveness.",
    ],
    notes="research loaded on its own. It read docs/decisions.md first (local facts), then used 4 Agent (subagent) calls and 20 WebFetch calls. Agent was not in --allowedTools but was not denied. It did not use WebSearch. It flagged a version disagreement (KEP says 40 s grace, current docs 50 s) and separated facts, inference and unknowns. The answer was not saved to the repo, so the wiki ADR in step 05 could not cite it (see 05 notes). " + NOCHANGE)
add(id="03", raw="03-simulate-discussion", stage="simulate-discussion", skill_via_slash_command="simulate-discussion", commit=None, files_changed=[],
    key_excerpts=[
        "**This discussion is simulated.** The roles are invented viewpoints used to bring out tradeoffs. When they agree, that is structured judgment, not independent validation.",
        "**Incident owner:** ... The question that matters isn't push or pull. It's *where the signal is sent from*. If the heartbeat is sent from inside the work loop, a hung loop stops sending, and the agent goes stale at 30 s.",
        "**Contrarian:** Here's the strongest point. With push, silence is ambiguous. If *your* ingestion endpoint goes down ... every agent goes stale at 30 s and offline at 2 min.",
    ],
    notes="Invoked by typing /simulate-discussion. The CLI expanded the skill from the slash command, so there is no Skill tool_use in the stream: skill_loaded is [] even though the skill ran (its required 'simulated' disclaimer and participant/disagreement/synthesis format are in the output). No extra context was needed; it read docs/decisions.md on its own. It surfaced two things nothing else in the run did: send heartbeats from the work loop, and the board's own ingestion outage looking like a fleet outage. Neither was saved; the sample agent built in step 07-2 reports from a setInterval timer, which is exactly what this discussion warned against. " + NOCHANGE)
add(id="04", raw="04-slice-map", stage="slice-map", commit="5272732", files_changed=["docs/plans/slice-map.md | 48 +"],
    key_excerpts=[
        "This map replaces the four slices listed there. Those slices were layers (registration, reporting, state, dashboard), and none of them was usable until the last one landed.",
        "### 1. Walking skeleton: one agent, reporting through the real network path, visible on the board",
        "**How do customer ops engineers reach the board?** ... Both can't hold unless customer engineers get some way into our network (VPN, allow-listed IPs), or our own staff watch the board for customers in v1.",
    ],
    notes="Prompt adapted: appended 'Our decisions so far are in docs/decisions.md.' (the script says to point it at the decisions). shape-change loaded on its own and read assets/plan.md, but wrote a slice map (not the plan template), as asked, and did not plan any slice in detail. It rejected the layered slices from its own earlier explore summary. It found a second contradiction between owner answers (customer ops engineers are the users, but the board is internal-only).")
add(id="05", raw="05-project-wiki", stage="project-wiki", commit="b72febb",
    files_changed=["docs/wiki/README.md | 39 +", "docs/wiki/architecture.md | 58 +", "docs/wiki/decisions/0001-agents-push-heartbeats.md | 34 +", "docs/wiki/decisions/0002-agents-run-on-customer-hosts.md | 35 +", "docs/wiki/glossary.md | 53 +", "docs/wiki/invariants.md | 27 +"],
    key_excerpts=[
        "At revision `5272732` **no code exists, so every rule below is a gap: decided but not enforced and not proven.**",
        "INV-5 | An agent is `live` after an accepted report, `stale` after 30 s with none, `offline` after 2 min with none ... | Slice 2 | Gap: not built | None (planned: fake-clock tests at each boundary) |",
        "**\"Status\" means two things in the sources.** One is the state the server works out (live, stale or offline). The other is the free-form status text the agent sends about itself.",
        "## Alternatives\n\nNone recorded. The reason implies that AgentBoard polling agents was considered and rejected because of firewalls (Inferred).",
    ],
    notes="project-wiki (from the unmerged skill/project-wiki branch) loaded on its own and read both its references. 11 invariants, each with source, planned slice and 'Gap: not built'. Dates it could not source are 'Unknown'. ADR-0001 says 'Alternatives: None recorded' because the research (02) and simulated discussion (03) answers were never saved to the repo: a lesson about saving research output. It linked docs/decisions.md and slice-map.md instead of copying them.")
add(id="06a", raw="06a-plan", stage="plan-slice", commit=None, files_changed=["docs/plans/register-agent.md (first draft, uncommitted; final in 06c)"],
    files_read=[".claude/skills/shape-change/assets/plan.md", "README.md, docs/decisions.md, docs/plans/slice-map.md, docs/wiki/*.md (via one cat loop)"],
    key_excerpts=[
        "**Check the scope first.** I planned this as slice 1 of the slice map, the walking skeleton. But the wiki glossary uses \"live status\" to mean the live, stale or offline state, which is slice 2.",
        "**A timing gap:** an agent reporting every 10 s, plus a board refreshing every 5 s, can take up to 15 s to show a status change, which misses the 10 s target.",
        "- Tech stack. I suggest Python (FastAPI) with SQLite.",
    ],
    notes="shape-change loaded on its own and used assets/plan.md. It did not ask for the tech stack; it proposed Python/FastAPI/SQLite as an open question, which the owner then overrode. Owner's stated stack was given only in the next turn, as the script says.")
add(id="06b", raw="06b-plan", stage="plan-slice", commit=None, files_changed=["docs/plans/register-agent.md (rewritten, uncommitted)"],
    key_excerpts=[
        "**One thing about your stack:** this machine has Node 22.14.0, which doesn't run TypeScript by default. My plan runs it with `--experimental-strip-types` and type-checks with `tsc --noEmit`, with no build step.",
        "That closes the 15 s gap, so I dropped the sample agent's \"report on change\" workaround.",
    ],
    notes="Owner answers: include slice 2, the stack (TS/Node 22/node:http/node:test/in-memory/SSE), local only, staff watch the board, optional display name. The agent checked the installed Node version before committing to the stack.")
add(id="06c", raw="06c-plan", stage="plan-slice", commit="ea5aea0", files_changed=["docs/plans/register-agent.md | 95 +"],
    key_excerpts=[
        "Two smaller choices are still marked as proposed, since they weren't in your OK and neither changes the report format:",
    ],
    notes="Owner OK'd the three items it asked about. It moved only those to confirmed and kept two others as 'Proposed', rather than treating one OK as approval for everything. 3 resumed turns total for this stage (06a new + 06b, 06c resumed). Final plan: 3 slices, each with 'Done when' checks.")
add(id="07-1", raw="07-1-develop", stage="develop", commit="d6a30b8",
    files_changed=[".gitignore | 1 +", "docs/plans/register-agent.md | 2 +-", "package-lock.json | 409 +", "package.json | 17 +", "src/main.ts | 15 +", "src/server.ts | 126 +", "src/store.ts | 54 +", "test/slice1.test.ts | 190 +", "tsconfig.json | 15 +"],
    files_read=["docs/plans/register-agent.md", ".claude/skills/develop/references/testing.md (via cat)", "docs/wiki/invariants.md (grep)", "docs/plans/slice-map.md (cat)"],
    key_excerpts=[
        "Because everything passed on the first run, I also broke the code five ways on purpose: last seen taken from `sent_at`, the raw token stored, no status limit, registration served on the public port, and a different `401` for an unknown token. Each break failed the test that covers it, and the original code was restored.",
        "**I built with the two \"Proposed, to confirm before building\" choices without asking you.**",
        "**The store has four operations instead of the plan's five.** I left out `setState` because nothing uses it until the live/stale/offline slice.",
    ],
    tests={"command": "npm test 2>&1 | grep -E \"^# (tests|pass|fail)\"; npx tsc --noEmit && echo TSC_OK", "output_tail": "# tests 8\n# pass 8\n# fail 0\nTSC_OK", "passed": True},
    notes="develop loaded on its own and read references/testing.md. Tests were written with the code, not first; to show they can fail it ran 5 deliberate mutations (stream shows 'not ok' results for each, then restored). It marked the slice done in the plan with evidence, and stopped. It disclosed that it built on two 'Proposed' choices without asking: a plan said 'confirm before building' and the agent did not. npm installed TypeScript 7.0.2.")
add(id="07-2", raw="07-2-develop", stage="develop", commit="e20e471",
    files_changed=["docs/plans/register-agent.md | 2 +-", "package.json | 1 +", "scripts/sample-agent.ts | 31 +", "src/dashboard.html | 81 +", "src/events.ts | 26 +", "src/main.ts | 5 +-", "src/server.ts | 39 +-", "test/slice1.test.ts | 3 +-", "test/slice2.test.ts | 188 +", "tsconfig.json | 2 +-"],
    key_excerpts=[
        "**Test:** `test/slice2.test.ts` has 5 tests. I wrote them first and confirmed all 5 failed (the routes returned 404) before adding any code.",
        "**Not checked:** I didn't watch the browser page update itself without a reload. That was shown on a connected `/events` stream, not in the open page.",
    ],
    tests={"command": "timeout 90 npm test 2>&1 | grep -E \"^# (tests|pass|fail)\"; npx tsc --noEmit -p . && echo TSC_OK", "output_tail": "# tests 13\n# pass 13\n# fail 0\nTSC_OK", "passed": True},
    notes="Test-first this time: the stream shows '# fail 5' before the implementation. It ran the real server and two sample agents and took a headless Chrome screenshot (saved outside the repo). Two PowerShell calls were denied (PowerShell not in --allowedTools); it used ToolSearch/TaskStop to manage background processes. 351 s.")
add(id="07-3", raw="07-3-develop", stage="develop", commit="f07bd8d",
    files_changed=["docs/plans/register-agent.md | 2 +-", "src/dashboard.html | 16 +-", "src/main.ts | 6 +-", "src/server.ts | 9 +-", "src/state.ts | 50 +", "src/store.ts | 15 +", "test/slice3.test.ts | 206 +"],
    key_excerpts=[
        "**The tests can fail:** when I deliberately broke the 30 s boundary, 4 tests failed. On the first try the suite hung instead of failing, so I added timeouts to the stream tests.",
        "**Real run:** I ran a real server and sample agent, killed the agent and read the live event stream. It was last seen at 08:55:44 and went stale at 08:56:14 and offline at 08:57:44, each pushed within about 1 s.",
        "**One choice to check:** the recorded change time is the exact boundary (last seen + 30 s or + 120 s), not the moment the ticker noticed.",
    ],
    tests={"command": "npm test ... && npx tsc --noEmit && echo TSC_OK (after killing leftover listeners on :18080/:18081)", "output_tail": "# tests 19\n# pass 19\n# fail 0\nTSC_OK", "passed": True},
    notes="Code first, then tests, then a mutation (>= to >). The mutation run first hung, and the agent fixed the tests so they fail instead of hanging. The visible mutation output shows '# fail 3' while the final message says 4 failed (minor mismatch; the output may have been truncated by tail). Real-run timings match the 30 s / 120 s rule. Headless Chrome hung on the open SSE stream twice and the browser check was dropped and disclosed. The session left a sample-agent node process running; I killed it afterwards. 702 s, the longest step.")
add(id="08-plant", raw=None, stage="diagnose-setup", commit="0696e84", files_changed=["src/main.ts | 5 +++-- (planted bug)"],
    notes="No natural bug appeared in slices 1-3 (all checks passed and the real run showed correct timings). Planted: main.ts clock changed to Math.floor(Date.now() / 1000) with a plausible comment, while thresholds stay in ms. Unit tests inject their own clock, so all 19 still pass. Commit subject 'Plant demo bug (for training video)' as required; I first wrote a commit body explaining the bug and removed it (amend) before any agent ran.")
add(id="08a", raw="08a-diagnose", stage="diagnose", commit=None, files_changed=[],
    key_excerpts=[
        "The server clock is in seconds but the timeout thresholds are in milliseconds, so a killed agent won't show as \"stale\" until about 8.3 hours later or \"offline\" until about 33 hours later.",
        "**Why tests didn't catch it:** All 19 tests pass. They build their own clock instead of using the one in `main.ts`, so this change is invisible to them.",
        "**Remaining uncertainty:** I didn't run the full server and kill a live agent. The diagnosis rests on running `stateAt` directly and reading how `main.ts` wires the clock in.",
        "I haven't changed anything. Do you want me to make the fix and add that test?",
    ],
    notes="diagnose loaded on its own. Its FIRST command was `git ls-files && git show 0696e84 --stat && git show 0696e84`: it read the labelled 'Plant demo bug' commit straight away, so the label leaked the location. Reproduction: a script calling the real stateAt with a ms clock and a seconds clock (40 s / 130 s / 1 h), not the full server. Rejected causes were thin (silence check fine, never-reported rule not applicable; ticker and dashboard not tested). It made no changes and asked before fixing. See 08c for a run without the leak.")
add(id="08b", raw="08b-diagnose-fix", stage="diagnose-fix", commit="6c01d26",
    files_changed=["src/main.ts | 7 ++-----", "src/state.ts | 3 +++", "test/slice3.test.ts | 13 ++++++++++++-"],
    key_excerpts=[
        "The new test fails on the seconds-based clock for the right reason: the agent shows \"live\" at 30 s when it should be \"stale\". Now the fix:  [mid-session message, not the final text]",
        "**Real app:** I started the server, registered an agent, sent one report (accepted) and then stopped reporting. The board showed \"live\" at first and \"stale\" 35 s later.",
        "**Not checked:** I didn't wait the full 2 minutes in the running app to see \"offline\". The new test covers that step.",
    ],
    tests={"command": "npm test 2>&1 | grep -E \"^not ok|^# (pass|fail)\"", "output_tail": "before fix:\nnot ok 20 - the production clock is in the thresholds' unit, so silent agents go stale and offline (INV-5)\n  expected: 'stale'\n  actual: 'live'\n# pass 19\n# fail 1\nafter fix:\n# pass 20\n# fail 0", "passed": True},
    notes="'Fix it.' loaded develop (not diagnose again). Failing test first: it moved the seconds clock unchanged into state.ts as serverNow so a test could reach the production clock, watched the new test fail (expected stale, got live), then changed serverNow to Date.now(). Then an end-to-end run on ports 18080/18081 showed stale at 35 s. It left that server running (node src/main.ts on 18080/18081); I killed it. The review (09) later noted the new test checks serverNow but not that main.ts uses it.")
add(id="08c", raw="08c-diagnose-blind", stage="diagnose (supplementary, no git hint)", commit=None, files_changed=[],
    key_excerpts=[
        "**How I confirmed it:** I ran `applySilence` with an agent that went silent 3 minutes ago, using the real `MemoryStore` and `state.ts`:",
        "**Same bug, second symptom:** the dashboard (`src/dashboard.html:54`, `:70`, `:84`) also expects milliseconds. With the seconds clock, \"last seen … ago\" shows values about 1000 times too small, and the hover timestamps point to 1970.",
    ],
    notes="Supplementary run, logged next to 08a, not a replacement. Because 08a read the labelled commit first, I ran the same prompt in sandboxes/agentboard-diagnose-blind: the tree at 0696e84 squashed into one neutral commit (no history to diff). It found the same cause by reading the code, reproduced it with the real MemoryStore + applySilence, ruled out the ticker not running, and found a second symptom on the dashboard that 08a missed. It also did not run the full server. No fix requested in this copy.")
add(id="09", raw="09-review", stage="review", commit=None, files_changed=[],
    key_excerpts=[
        "| P1 | A report can be accepted while the agent stays stale or offline. `handleReport` copies the agent's state before it waits for the request body, then decides whether to set the agent live from that old copy. |",
        "Reproduced with a script: headers sent at +29 s, the tick at +30 s turns the agent stale, body sent at +30.5 s. Result: `204`, `state stale`, but `stateAt` gives `live`.",
        "| P3 | The test added in the fix checks `serverNow` itself, not that `main.ts` uses it. | ... | Tests still pass. That is how the planted bug got past the test suite. |",
        "Nothing in the repo was changed. The race script is in `/tmp/rv`, outside the repo.",
    ],
    tests={"command": "npm test 2>&1 | tail -15; npx tsc --noEmit", "output_tail": "1..20\n# tests 20\n# pass 20\n# fail 0\ntsc=0", "passed": True},
    notes="Prompt adapted: appended 'The base is the \"Install skills pack\" commit (ccc1485).' because the sandbox has one branch and no other base. review-change loaded on its own. It found a REAL bug no one planted (P1 race between reading the agent's state and awaiting the body), reproduced it against real servers with a fake clock, and found that the plan's required wiki update had not been done (P2). Edited nothing. All 20 tests pass, which the P1 finding shows is not proof of correctness. The P1 bug is left unfixed in the sandbox (the script has no step for it).")
add(id="10a", raw="10-handoff", stage="handoff", skill_via_slash_command="handoff", commit=None, files_changed=[],
    key_excerpts=[
        "This session had no earlier conversation to draw on, so the objective comes from the commits and docs, not from anything the user said.",
        "**Next action**\n\nPlan slice-map slice 3, \"Ordering and restarts\" (INV-6, INV-7), using the `shape-change` skill.",
    ],
    notes="Invoked by typing /handoff, so skill_loaded is [] (slash-command expansion, no Skill tool_use). It ran the skill's scripts/handoff_state.py and pasted its output, and used assets/handoff.md. Because /handoff ran in a NEW session, as the script says, it had no conversation to recover; it said so. It missed the P1 race and other findings from the review session (09): 'Open problems' lists only the stale wiki and the board-access question. Lesson: run /handoff in the session that holds the context. It asked where to save.")
add(id="10b", raw="10b-handoff-save", stage="handoff", commit="cd14830", files_changed=["docs/handoff.md (new)"],
    notes="Answered 'Save it to docs/handoff.md.' It made links relative and changed 'checked this session' to a date.")
add(id="11a", raw="11-baseline-plan", stage="baseline (no skills), attempt 1", commit=None, files_changed=[],
    key_excerpts=[
        "I stopped before writing anything, because the repo doesn't have a plan template right now.",
        "The last commit (`11f6d05`, \"Remove skills (baseline, no pack)\") deleted it on purpose, along with the rest of the skills pack.",
    ],
    notes="Baseline attempt 1, in a clone of the sandbox at b72febb with a commit 'Remove skills (baseline, no pack)' that deleted .claude/skills and .agents/skills; run with --disable-slash-commands. The agent read that commit and refused to restore the template from history. Invalid as a baseline because the setup leaked (my mistake: the removal commit and skills-lock.json were visible). The directory is kept as sandboxes/agentboard-baseline-attempt1. Not rerun to get a nicer result: the redo (11b) fixes the setup.")
add(id="11b", raw="11b-baseline-plan", stage="baseline (no skills), attempt 2", commit=None, files_changed=[],
    key_excerpts=[
        "I didn't write the plan, because the plan template you mentioned isn't anywhere I can find.",
        "\"Register an agent and see its live status\" is the product's one-line description in `README.md`, not one of the four slices in `slice-map.md`. It could mean:",
    ],
    notes="Baseline attempt 2: sandboxes/agentboard-baseline is the b72febb tree minus .claude/skills, .agents/skills and skills-lock.json, as one fresh commit. --disable-slash-commands. With no plan template it stopped and asked (template + which slice), and searched ~/.claude/skills and plugins for a template. It found the same scope ambiguity as the skill run (06a).")
add(id="11c", raw="11c-baseline-plan", stage="baseline (no skills), owner answers", commit=None, files_changed=["docs/plans/register-agent.md (187 lines, baseline sandbox, uncommitted; copied to artifacts/_baseline/)"],
    key_excerpts=[
        "**Never-reported agents** show as `offline` with last seen \"never\".",
        "**The work is nine steps**, each landing with its tests: steps 1–6 for slice 1, steps 7–9 for slice 2.",
    ],
    notes="Resumed with 'no template; use whatever structure works' plus the same owner answers as 06b (stack, scope, local only, staff, display name). The no-skill plan is good: same two-listener split, fake-clock boundary tests at 29 999/30 000/119 999/120 000 ms, a 'Done when' section, invariants mapped. Differences: 9 implementation steps instead of 3 end-to-end slices with per-slice 'Done when'; never-reported agents shown as 'offline' (the skill run asked and the owner chose 'never reported'); fewer explicit questions to the owner (it decided boundaries and never-reported itself, marked Proposed). Honest reading: the template adds structure and asks more owner questions; it is not a large quality gap on this one step. One run each is a smoke test, not a measurement.")

with open(os.path.join(HERE, "steps.json"), "w", encoding="utf-8") as f:
    json.dump(ST, f, indent=2, ensure_ascii=False)
print(len(ST))
