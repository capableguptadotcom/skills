# From idea to shipped code with this pack

How work should move from an idea to merged code using the skills here, traced through one example: *"I want to build a platform for managing agents."* The slice we follow is **"register an agent and see its live status."**

`project-wiki` (branch `skill/project-wiki`) and `deepen-prompt` (branch `skill/deepen-prompt`) are not on `main` yet. Statecharts come from a personal skill installed per app.

## The flow

```mermaid
flowchart TD
  I[Idea] --> X["shape-change: explore<br/>who, why, riskiest assumption"]
  X --> M["Slice map: ordered slices<br/>(no owner today)"]
  M --> W["project-wiki: system map, glossary,<br/>invariants, first ADRs"]
  W --> P["shape-change: plan ONE slice<br/>docs/plans/&lt;slice&gt;.md"]
  P --> S["statechart for any flow with states<br/>linked from the wiki"]
  S --> D["develop: build the slice, prove it,<br/>mark it done, stop"]
  D --> R["review-change"]
  R -->|finding| D
  R --> C["Commit code + wiki + ADRs together"]
  C -->|next slice| P
  C -->|design changed| N["New ADR supersedes old"] --> P
  D -.bug.-> G[diagnose] -.-> D
  X -.unknown fact.-> Q[research]
  X -.hard trade-off.-> SD[simulate-discussion]
  D -.session ends.-> H[handoff]
```

Who owns each step:

| Step | Owner | In | Out | Move on when |
| --- | --- | --- | --- | --- |
| Explore | `shape-change` (exploration) | The idea | Who it's for, the outcome, the riskiest assumption | Every open choice is decided or deferred |
| Unknown fact | `research` | A question ("Can our runtime report a heartbeat?") | A cited answer | The answer changes or confirms a decision |
| Hard trade-off | `simulate-discussion` | One decision | The real disagreements and what would settle them | You know which evidence decides it |
| Break into slices | **No owner.** Use `shape-change` at system level | Explore output | An ordered list of slices, riskiest first | You agree the order |
| Record the system | `project-wiki` | Decisions so far, plus the code once it exists | Map, glossary, invariants, ADRs, open questions marked *Unknown* | Every rule names an owner or is marked as a gap |
| Plan one slice | `shape-change` (plan template) | One slice from the map | `docs/plans/<slice>.md` with decisions, open questions and slices with "done when" | Every "done when" is a check someone can run |
| State model | statechart (personal) | A flow with states | A chart page, linked from the wiki | Every state and transition has a name |
| Sharpen a prompt | `deepen-prompt` | A prompt you're about to hand to an agent | The same task with inputs and a check that could fail | Use it before long or delegated runs only |
| Build | `develop` | The plan and one slice | Code, tests, evidence, the slice marked done | The slice's check passes at this revision |
| Bug on the way | `diagnose` | A failure | The cause and a reproduction, then a fix if you asked | The reproduction passes |
| Review | `review-change` | The diff and the plan | Findings with evidence | No findings left that you'd act on |
| Tidy | `simplify-code` | Code that works but is hard to read | Same behavior, clearer code | The checks still pass |
| Pause | `handoff` | The session | A note for the next session | The next step can start without a question |

## The four questions

**What breaks a big idea into pieces, and who decides the order?** Nothing in the pack does it today. `shape-change` plans *one* change, and its slices are steps inside that change, not features of a product. Until something owns this, ask `shape-change` for a slice map at system level and save it to the wiki's plans page. The agent recommends an order (the riskiest assumption first, then one thin end-to-end path, then the rest). **You decide the order.** Reorder whenever a slice teaches you something, because the design will change.

**Where do architecture, invariants and state models live, and how do they stay current?** In the repository, next to the code:
- `project-wiki` owns the system map, the glossary, the invariants (each with owner, enforcement point and test) and the ADRs.
- The statechart owns state models. The wiki links to it and does not copy it.
- Performance targets go in as invariants with numbers, or as *Unknown*.

They stay current by habit, not machinery: commit docs with the code; keep counts and full file lists out of maps; supersede an ADR instead of editing it; add a new term to the glossary the day someone first says it. In trials, agents kept a committed wiki current in 20 runs out of 20 with nothing more.

**How does a slice go from the plan to code? Is `develop` needed?** The minimum is a convention: the plan is a file, each slice has a "done when" check, and you say *"Build slice 2 of `docs/plans/register-agent.md`. Prove it, mark it done, stop."* The open question is whether `develop` does that better than an agent with no skill. A separate session is testing it ([develop-next-slice](#local_9e108990-0d83-40f1-a9d1-6132af911b5b)). Until it reports, use the convention: it works with or without `develop`.

**Which gaps does this expose?** See the ranked actions at the end.

## Scenario 1: a new project, from nothing

1. **Explore.** *"I want to build a platform for managing agents. Grill me before we design anything."* `shape-change` asks one question at a time: who registers agents, where they run (your hosts or the customer's), who owns an agent's lifecycle, what "live" means (seconds or minutes).
2. **Settle facts and trade-offs.** *"Research how long-lived agents usually report status: push heartbeats or polling, with sources."* Then `/simulate-discussion should agents push heartbeats or should the platform poll?`
3. **Slice map.** *"Break this platform into vertical slices, riskiest first. Each slice must be usable end to end. Don't plan any slice in detail yet."* You reorder it. "Register an agent and see its live status" goes first because it tests the riskiest assumption: that status can be trusted.
4. **Start the wiki.** *"Create the project wiki from what we've decided: system map, glossary (agent, registration, heartbeat, status), invariants, and ADRs for heartbeat-push and where agents run. Mark anything undecided as Unknown."* Commit it.
5. **Plan the slice.** *"Plan the slice 'register an agent and see its live status' with the plan template. Save it to `docs/plans/register-agent.md`."* Typical slices: (1) a registration API that stores an agent; (2) a heartbeat endpoint that updates `last_seen`; (3) a status rule (online, stale, offline) with timeouts; (4) a dashboard row that updates live.
6. **State model.** *"Draw the statechart for an agent's status: registered → online → stale → offline, and back. Link it from the wiki."* This is where unnamed states show up: what is an agent that registered but never sent a heartbeat?
7. **Build slice by slice.** *"Build slice 1 of `docs/plans/register-agent.md`. Prove it with a test, mark it done, stop."* Then slice 2, and so on.
8. **Review.** *"Review this branch against `docs/plans/register-agent.md` and the invariants page."*
9. **Commit** code, plan status, wiki, ADRs and the statechart together. On to the next slice in the map.

## Scenario 2: an existing codebase with progress but few docs

1. **Commit whatever docs exist now**, even rough ones, so git can date any drift from here on.
2. **Recover the system.** *"Create a project wiki for this repo. Label everything as Observed from code, not accepted. Note the revision. List the rules nobody enforces as gaps."*
3. **Recover the state model.** *"Draw the statechart for agent status as the code implements it today. Mark states the code has but nobody named."* In the user's real app this found unnamed states and a reversed rule that an ADR had missed.
4. **Accept or change.** Go through the Observed claims with `shape-change`: *"Grill me on the gaps and open questions in the wiki, one at a time."* Each answer becomes an accepted ADR or a planned fix.
5. **Plan and build the slice** as in Scenario 1, steps 5–9. If the slice exists only partly, the plan says what exists and starts from there.
6. When the code surprises you: *"Agents show online after they've been killed. Why?"* (`diagnose`) before planning any change.

## Scenario 3: one new feature in a documented codebase

Example feature: *"Show why an agent went offline."*

1. **Plan, reading the docs first.** *"Plan showing the reason an agent went offline. Read the wiki, the ADRs and the status statechart first. Grill me only on what they don't answer."* `shape-change` should not ask what the docs already settle.
2. **Update the model before the code.** *"Add an offline reason to the status statechart and to the glossary."* If this reverses a decision: *"Write an ADR that supersedes ADR-003. Leave ADR-003 as written."*
3. **Build:** *"Build slice 1 of `docs/plans/offline-reason.md`, prove it, mark it done, stop."*
4. **Review:** *"Review this branch. Check that the code matches the statechart and glossary."* (Today `review-change` doesn't check this on its own; see gap 3.)
5. **Commit** code and docs together.

## Advice and actions, ranked by value

1. **Merge `project-wiki` into the pack.** It already has evaluation cases. Without it, nothing in the pack writes the architecture, invariants or ADRs that every later step reads. *Action:* review the `skill/project-wiki` branch, run its cases against no skill, merge if it wins.
2. **Give the whole-system breakdown an owner, but test first.** This is the biggest hole in the flow. *Action:* add an `eval/shape-change` case: "break a platform idea into ordered vertical slices, riskiest first, don't plan them." If `shape-change` fails it, add a short slice-map step to its exploration reference. Don't add a new skill.
3. **Make `review-change` check a diff against the glossary, ADRs and statechart.** This is where drift gets caught. *Action:* finish the `eval/review-glossary-adr` case (a diff that contradicts an ADR or narrows a term), confirm it fails today, then change the skill.
4. **Settle what `develop` is for.** *Action:* wait for [develop-next-slice](#local_9e108990-0d83-40f1-a9d1-6132af911b5b). If `develop` doesn't beat no skill at "build slice N, prove it, mark it done, stop," keep the convention and slim `develop` down or drop it.
5. **Name the plan's home and status.** `assets/plan.md` has no place for "done" or for where it's saved. *Action:* a case that builds a slice and checks the plan is marked done. If it fails, add a status column to the template.
6. **Keep statecharts personal, linked from the wiki.** *Action:* one line in the `project-wiki` page guide: "link state models, don't copy them."
7. **Write down the habits.** *Action:* add four lines to each app's `AGENTS.md`: commit docs with code; no counts or file lists in maps; supersede ADRs; add new terms to the glossary. Ship no script.
8. **Use `deepen-prompt` only for long or delegated runs.** For a routine slice, a plan with "done when" checks is already a deep prompt.
