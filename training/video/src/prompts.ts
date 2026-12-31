import { Kind } from "./kit/theme";

export type PromptRef = { text: string; skill?: string; kind?: Kind; note?: string };

/** Exact prompts typed in each scene (from the captured runs), shown with a copy button in the player page. */
export const PROMPTS: Record<string, PromptRef[]> = {
  "s02-skill": [{ text: "I want to build a platform for managing AI agents. Grill me before we design anything.", skill: "shape-change", kind: "decide" }],

  // New project: AgentBoard
  "c1-02": [{ text: "I want to build a platform for managing AI agents. Grill me before we design anything.", skill: "shape-change", kind: "decide", note: "Then answer one question per turn, in the same session." }],
  "c1-03": [{ text: "Restart: yes, a run ID generated at startup that resets the counter. Hosting: we host the board for v1, reachable only from our network until auth exists. …", skill: "shape-change", kind: "decide", note: "An owner answer in the same session; the agent then pointed out the conflict." }],
  "c1-04": [
    { text: "Research how long-running agents usually report status to a control plane: push heartbeats or polling. Cite sources.", skill: "research", kind: "decide" },
    { text: "/simulate-discussion should agents push heartbeats or should the platform poll them?", skill: "simulate-discussion", kind: "decide" },
  ],
  "c1-05": [{ text: "Save the research answer and the discussion's synthesis to docs/research/heartbeats.md, and link them from the decision record.", kind: "record", note: "Not typed in the run — this is the step that was missing." }],
  "c1-06": [{ text: "Break AgentBoard into vertical slices, riskiest first. Each slice must be usable end to end. Don't plan any slice in detail yet. Save it to docs/plans/slice-map.md. Our decisions so far are in docs/decisions.md.", skill: "shape-change", kind: "decide" }],
  "c1-07": [{ text: "Create the project wiki from what we've decided: system map, glossary (agent, registration, heartbeat, status), invariants, and decision records for heartbeat-push and where agents run. Mark anything undecided as Unknown.", skill: "project-wiki", kind: "record" }],
  "c1-08": [{ text: "Plan the slice 'register an agent and see its live status' with the plan template. Save it to docs/plans/register-agent.md.", skill: "shape-change", kind: "decide" }],
  "c1-09": [{ text: "Plan the slice 'register an agent and see its live status' with the plan template. Save it to docs/plans/register-agent.md.", note: "Same prompt, run with skills removed and --disable-slash-commands." }],
  "c1-10": [
    { text: "Build slice 1 of docs/plans/register-agent.md. Prove it with a test, mark it done, stop.", skill: "develop", kind: "build" },
    { text: "Build slice 2 of docs/plans/register-agent.md. Prove it with a test, mark it done, stop.", skill: "develop", kind: "build" },
  ],
  "c1-11": [
    { text: "Agents still show online after I kill them. Why?", skill: "diagnose", kind: "fix" },
    { text: "Fix it.", skill: "develop", kind: "build", note: "Same session as the diagnosis." },
  ],
  "c1-12": [{ text: "Review this branch against docs/plans/register-agent.md and the invariants page. The base is the \"Install skills pack\" commit (ccc1485).", skill: "review-change", kind: "prove" }],
  "c1-13": [{ text: "/handoff", skill: "handoff", kind: "record", note: "Run it at the end of the session that did the work." }],

  // Cheat sheet
  "s93-close": [{ text: "npx skills add capableguptadotcom/skills --copy --agent claude-code codex -y", note: "Run in each product repository, then commit .claude/skills, .agents/skills and skills-lock.json." }],
};

// v2 scenes reuse the prompts typed in the captured runs.
// develop was retired from the pack after these runs: building needs no skill, so the player shows those prompts without one.
const pick = (...ids: string[]) =>
  ids.flatMap((id) => PROMPTS[id] ?? []).map((p) => (p.skill === "develop" ? { ...p, skill: undefined, note: p.note ?? "Recorded with develop, since retired; the agent builds without a skill." } : p));
Object.assign(PROMPTS, {
  "v2-p2": pick("c1-02"),
  "v2-p3": pick("c1-03"),
  "v2-h3": pick("c1-06", "c1-08", "c1-10"),
  "v2-h4": pick("c1-10", "c1-12"),
  "v2-c2": pick("s93-close"),
} satisfies Record<string, PromptRef[]>);
