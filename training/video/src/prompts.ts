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

  // Inherited codebase: payment_service
  "c3-02": [{ text: "Create a project wiki for this repo. Label everything as Observed from code, not accepted. Note the revision. List the rules nobody enforces as gaps.", skill: "project-wiki", kind: "record" }],
  "c3-03": [
    { text: "Grill me on the gaps and open questions in the wiki, one at a time.", skill: "project-wiki", kind: "record", note: "project-wiki loaded here, not shape-change." },
    { text: "Let's stop the grilling here. Record my three answers so they last, as accepted decision records or as planned fixes, whichever fits each one.", kind: "record" },
  ],
  "c3-04": [{ text: "Support says a customer got two refunds of 800 rupees on a 1,000 rupee Razorpay payment, so 1,600 went back. Why?", skill: "diagnose", kind: "fix" }],
  "c3-05": [
    { text: "Fix it.", skill: "develop", kind: "build", note: "What was typed — it went wider than the bug." },
    { text: "Fix it with the smallest change. Don't change the API or decide the open refund question; ask me first.", kind: "build", note: "What we'd type next time." },
  ],
  "c3-06": [{ text: "Plan rejecting a currency that doesn't match the gateway.", skill: "shape-change", kind: "decide" }],

  // Documented codebase: Screen-AI
  "c2-02": [{ text: "Why does a screening allow only one respondent?", skill: "project-wiki", kind: "record" }],
  "c2-03": [{ text: "Plan showing an 'Edited' label on each saved answer the respondent has corrected, so they can see at a glance which answers they changed. Read the glossary, the module map and the decision records first. Grill me only on what they don't answer. Save the plan to docs/plans/edited-answer-label.md.", skill: "shape-change", kind: "decide" }],
  "c2-04": [{ text: "1. On screen only. Defer the PDF. 2. Label only, no earlier wording. 3. Draft them and mark them for native-speaker review in the plan.", kind: "decide", note: "The owner's answers, same session." }],
  "c2-05": [{ text: "Build slice 1 of docs/plans/edited-answer-label.md. Prove it, mark it done, stop.", skill: "develop", kind: "build" }],
  "c2-06": [{ text: "Build slice 2 of docs/plans/edited-answer-label.md. Prove it, mark it done, stop.", skill: "develop", kind: "build" }],
  "c2-07": [
    { text: "Review this branch against docs/plans/edited-answer-label.md, the glossary and the decision records. The base is 55a26d5 (Install skills pack).", skill: "review-change", kind: "prove" },
    { text: "Fix the P3 finding.", skill: "develop", kind: "build" },
  ],
  "c2-08": [{ text: "In frontend, npx playwright test tests/assessment-session.spec.ts tests/live-product.spec.ts fails with many fast failures across unrelated tests after slice 2, but passes with --workers=1. Why?", skill: "diagnose", kind: "fix" }],
  "c2-09": [
    { text: "Update the docs this change made wrong, and nothing else.", skill: "project-wiki", kind: "record" },
    { text: "Simplify the code this branch added without changing behavior. The base is 55a26d5 (Install skills pack).", skill: "simplify-code", kind: "build" },
  ],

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
  "v2-h1": pick("c1-02", "c1-04", "c3-05"),
  "v2-h2": pick("c1-07", "c1-05", "c2-02", "c1-13"),
  "v2-h3": pick("c1-06", "c1-08", "c1-10"),
  "v2-h4": pick("c1-10", "c1-12"),
  "v2-h5": pick("c3-04", "c2-08"),
  "v2-w1": pick("c3-02", "c2-03"),
  "v2-c2": pick("s93-close"),
} satisfies Record<string, PromptRef[]>);
