import React from "react";
import { AbsoluteFill, Img, interpolate, useCurrentFrame } from "remotion";
import { c, fonts } from "../kit/theme";
import { asset, rise, useCue, useIn } from "../kit/timing";
import { Chip, Scene } from "../kit/Scene";
import { Terminal } from "../kit/Terminal";
import { DocCard, LookFor } from "../kit/Panels";
import { Caveat, ChapterCard, meta, StepLayout } from "../kit/Step";

const CH = "New project";
const REPO = "agentboard  (main)";

export const C1Intro: React.FC = () => (
  <Scene id="c1-01">
    <C1IntroBody />
  </Scene>
);
const C1IntroBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const watch = cue("watch", 18);
  return (
    <AbsoluteFill>
      <ChapterCard
        n={1}
        title="A new project, from nothing"
        sub="AgentBoard: register AI agents that run on customers' hosts, and see which ones are alive."
        color={c.decide}
        facts={[
          { k: "steps", v: "11, idea → handoff", at: cue("facts", 12) },
          { k: "sessions", v: "real claude -p runs", at: cue("facts", 12) + 10 },
          { k: "agent time", v: "≈ 37 min · $7.52", at: cue("facts", 12) + 20 },
          { k: "stack", v: "TypeScript · Node 22 · SSE", at: cue("facts", 12) + 30 },
        ]}
      />
      <div
        style={{
          position: "absolute",
          right: 110,
          bottom: 120,
          width: 760,
          borderRadius: 14,
          overflow: "hidden",
          border: `1px solid ${c.line}`,
          boxShadow: "0 30px 80px rgba(0,0,0,.5)",
          opacity: frame >= watch - 30 ? inn(watch - 30, 20) : 0,
          rotate: "-1.2deg",
        }}
      >
        <Img src={asset("shots/agentboard.png")} style={{ width: "100%", display: "block" }} />
        <div style={{ position: "absolute", left: 14, bottom: 10, fontFamily: fonts.mono, fontSize: 18, color: c.dim, background: "rgba(10,14,19,.8)", padding: "2px 8px", borderRadius: 6 }}>
          the board it built — real screenshot
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const C1Explore: React.FC = () => (
  <Scene id="c1-02">
    <C1ExploreBody />
  </Scene>
);
const C1ExploreBody: React.FC = () => {
  const cue = useCue();
  const q1 = cue("q1", 6.4);
  const inc = cue("incident", 10.2);
  const ch = cue("challenge", 15.3);
  const gap = cue("gap", 25.4);
  return (
    <StepLayout
      chapter={CH}
      step="explore"
      color={c.decide}
      active={["idea", "shape"]}
      left={
        <Terminal
          title={REPO}
          width={1060}
          height={720}
          fontSize={23}
          prompt="I want to build a platform for managing AI agents. Grill me before we design anything."
          typeAt={8}
          skill="shape-change"
          skillAt={cue("skill", 5.1)}
          lines={[
            { text: "Question 1: Who is the person this is for, and what are they doing today that hurts?", tone: "q", at: q1 },
            { text: "My recommendation is A, unless you have evidence for B.", tone: "dim", at: q1 + 14 },
            { text: "", at: inc },
            { text: "❯ … Last month a customer's agent hung for most of a day and nobody noticed until a user complained.", tone: "ok", at: inc },
            { text: "", at: ch },
            { text: "A hung agent usually still has a running process, and a heartbeat sent from a background thread keeps arriving while the main loop is stuck.", at: ch, hl: ch + 20 },
            { text: "", at: gap },
            { text: "❯ A for v1: liveness, plus whatever status string the agent reports about itself. … Alerts are out of v1, the dashboard comes first.", tone: "ok", at: gap - 40 },
            { text: "One thing about those choices, said once so it's on record: v1 would not have caught last month's incident.", tone: "head", at: gap, hl: gap + 20 },
          ]}
          meta={meta({ min: 1.4, usd: 0.35, extra: "5 turns, one question each" })}
          metaAt={gap + 40}
        />
      }
      right={
        <LookFor
          at={q1 + 20}
          width={620}
          items={[
            { text: "One question at a time, each with a recommendation", at: q1 + 20 },
            { text: "It tests the obvious design against your real incident", at: ch + 30 },
            { text: "A scope cut is written down as a known gap", at: gap + 30 },
          ]}
        />
      }
    />
  );
};

export const C1Traps: React.FC = () => (
  <Scene id="c1-03">
    <C1TrapsBody />
  </Scene>
);
const C1TrapsBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const restart = cue("restart", 3.2);
  const conflict = cue("conflict", 12.5);
  const lesson = cue("lesson", 19.9);
  const Card: React.FC<{ at: number; head: string; quote: string; tag: string }> = ({ at, head, quote, tag }) => (
    <div
      style={{
        flex: 1,
        padding: "30px 34px",
        borderRadius: 18,
        background: c.panel,
        border: `1px solid ${c.line}`,
        borderTop: `4px solid ${c.fix}`,
        opacity: frame >= at ? 1 : 0,
        ...rise(inn(at, 16)),
      }}
    >
      <div style={{ fontFamily: fonts.mono, fontSize: 20, color: c.fix, letterSpacing: 1, textTransform: "uppercase" }}>{tag}</div>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, marginTop: 12, lineHeight: 1.15 }}>{head}</div>
      <div style={{ fontFamily: fonts.mono, fontSize: 24, color: c.dim, marginTop: 20, lineHeight: 1.5 }}>“{quote}”</div>
    </div>
  );
  return (
    <AbsoluteFill>
      <StepLayout
        chapter={CH}
        step="explore — the holes"
        color={c.decide}
        active={["shape"]}
        left={
          <div style={{ display: "flex", gap: 34, width: 1760 }}>
            <Card
              at={restart}
              tag="a decision we'd just agreed"
              head="What happens to the sequence counter when an agent restarts?"
              quote="With the counter rule as agreed, every report it sends after that is ignored and the agent looks stale forever."
            />
            <Card
              at={conflict}
              tag="two answers that can't both hold"
              head="Agents run on customer hosts. The server is only on our network."
              quote="The conflict: the agents run on customer hosts. If the whole server is reachable only from our network, their reports can't arrive."
            />
          </div>
        }
      />
      <div
        style={{
          position: "absolute",
          left: 80,
          right: 80,
          bottom: 150,
          fontSize: 40,
          fontFamily: fonts.display,
          fontWeight: 700,
          opacity: frame >= lesson ? 1 : 0,
          ...rise(inn(lesson, 16)),
        }}
      >
        Before the code exists, a contradiction costs <span style={{ color: c.decide }}>one sentence</span> to fix.
      </div>
    </AbsoluteFill>
  );
};

export const C1Research: React.FC = () => (
  <Scene id="c1-04">
    <C1ResearchBody />
  </Scene>
);
const C1ResearchBody: React.FC = () => {
  const cue = useCue();
  const r = cue("research", 1.7);
  const d = cue("discuss", 12.6);
  return (
    <StepLayout
      chapter={CH}
      step="unknown fact · hard trade-off"
      color={c.decide}
      active={["research", "discuss"]}
      leftWidth={870}
      left={
        <Terminal
          title={REPO}
          width={870}
          height={720}
          fontSize={21}
          cps={2.4}
          prompt="Research how long-running agents usually report status to a control plane: push heartbeats or polling. Cite sources."
          typeAt={4}
          skill="research"
          skillAt={r + 20}
          lines={[
            { text: "| Prometheus pulls because you can \"more easily and reliably tell if a target is down\". … Its own maintainers concede that pull struggles with endpoints behind firewalls or NAT. |", at: r + 40 },
            { text: "Kubelet Lease renewal interval: only the KEP gives 10 s; the current pages I read show no default.", tone: "dim", at: r + 70 },
            { text: "", at: cue("infer", 7.2) },
            { text: "\"Usually\" is my inference from these seven systems, not a survey.", tone: "head", at: cue("infer", 7.2), hl: cue("infer", 7.2) + 10 },
          ]}
          meta={meta({ min: 1.4, usd: 0.4, extra: "7 systems cited" })}
          metaAt={cue("infer", 7.2) + 30}
        />
      }
      right={
        <Terminal
          title={REPO}
          width={830}
          height={720}
          fontSize={21}
          cps={2.4}
          prompt="/simulate-discussion should agents push heartbeats or should the platform poll them?"
          typeAt={d - 50}
          lines={[
            { text: "This discussion is simulated. … When they agree, that is structured judgment, not independent validation.", tone: "dim", at: d },
            { text: "", at: d },
            { text: "Contrarian: With push, silence is ambiguous. If your ingestion endpoint goes down … every agent goes stale.", at: d + 30 },
            { text: "", at: cue("best", 17) },
            { text: "Incident owner: The question that matters isn't push or pull. It's where the signal is sent from. If the heartbeat is sent from inside the work loop, a hung loop stops sending.", tone: "q", at: cue("best", 17), hl: cue("best", 17) + 20 },
          ]}
          meta="0.8 min · $0.22 — real run · ran by name (/simulate-discussion)"
          metaAt={cue("best", 17) + 30}
        />
      }
    />
  );
};

export const C1Lost: React.FC = () => (
  <Scene id="c1-05">
    <C1LostBody />
  </Scene>
);
const C1LostBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const adr = cue("adr", 5.2);
  const timer = cue("timer", 9.8);
  const lesson = cue("lesson", 16.5);
  return (
    <AbsoluteFill>
      <StepLayout
        chapter={CH}
        step="the lost idea"
        color={c.fix}
        active={["research", "discuss", "record"]}
        leftWidth={1760}
        left={
          <div style={{ display: "flex", gap: 34 }}>
            <DocCard
              path="docs/wiki/decisions/0001-agents-push-heartbeats.md"
              width={860}
              height={420}
              fontSize={25}
              style={{ opacity: inn(adr, 14) }}
              lines={[
                { text: "ADR-0001: Agents push heartbeats to a small HTTP API", tone: "h2" },
                { text: "Status: Accepted · Authority: Product owner, in the explore session", tone: "dim" },
                { text: "## Alternatives", tone: "h2" },
                { text: "None recorded. The reason implies that AgentBoard polling agents was considered and rejected because of firewalls (Inferred).", hl: adr + 20 },
              ]}
            />
            <DocCard
              path="scripts/sample-agent.ts — built in slice 2"
              width={820}
              height={420}
              fontSize={25}
              accent={c.fix}
              style={{ opacity: inn(timer, 14) }}
              lines={[
                { text: "// Sample agent: reports to the board every 10 s.", tone: "code" },
                { text: "console.log(`run ${runId}, status \"${status}\"`);", tone: "code" },
                { text: "send();", tone: "code" },
                { text: "setInterval(send, 10_000);", tone: "code", hl: timer + 16 },
                { text: "" },
                { text: "A timer keeps reporting while the work loop is stuck.", tone: "q", at: timer + 30 },
              ]}
            />
          </div>
        }
      />
      <div style={{ position: "absolute", left: 80, bottom: 150, right: 80, opacity: frame >= lesson ? 1 : 0, ...rise(inn(lesson, 16)) }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 56 }}>
          If an answer matters, <span style={{ color: c.record }}>save it as a file.</span>
        </div>
        <div style={{ fontSize: 30, color: c.dim, marginTop: 10 }}>The agent can't remember a conversation it wasn't in.</div>
      </div>
    </AbsoluteFill>
  );
};

/** Layers vs vertical slices. */
const SliceViz: React.FC<{ layersAt: number; vertAt: number; firstAt: number }> = ({ layersAt, vertAt, firstAt }) => {
  const frame = useCurrentFrame();
  const inn = useIn();
  const layers = ["Registration", "Reporting", "State", "Dashboard"];
  const vt = inn(vertAt, 30);
  const cols = ["1 · walking skeleton", "2 · live / stale / offline", "3 · ordering & restarts", "4 · ops manage their fleet"];
  return (
    <div style={{ position: "relative", width: 1000, height: 620 }}>
      {layers.map((l, i) => (
        <div
          key={l}
          style={{
            position: "absolute",
            left: 0,
            top: 40 + i * 120,
            width: 1000,
            height: 96,
            borderRadius: 12,
            background: c.panel,
            border: `1px solid ${c.line2}`,
            display: "flex",
            alignItems: "center",
            paddingLeft: 28,
            fontSize: 30,
            fontWeight: 600,
            color: interpolate(vt, [0, 1], [1, 0.45]) > 0.6 ? c.text : c.dim,
            opacity: frame >= layersAt + i * 6 ? inn(layersAt + i * 6, 12) : 0,
          }}
        >
          {l}
          <span style={{ marginLeft: "auto", marginRight: 24, fontFamily: fonts.mono, fontSize: 20, color: c.fix, opacity: 1 - vt }}>
            {i < 3 ? "not usable yet" : "usable only now"}
          </span>
        </div>
      ))}
      {cols.map((col, i) => {
        const at = vertAt + i * 10;
        const p = inn(at, 18);
        const isFirst = i === 0 && frame >= firstAt;
        return (
          <div
            key={col}
            style={{
              position: "absolute",
              left: 300 + i * 172,
              top: 20,
              width: 150,
              height: interpolate(p, [0, 1], [0, 520]),
              borderRadius: 14,
              background: isFirst ? `${c.build}40` : `${c.build}1a`,
              border: `2px solid ${c.build}${isFirst ? "" : "88"}`,
              boxShadow: isFirst ? `0 0 40px ${c.build}55` : undefined,
            }}
          >
            <div style={{ position: "absolute", top: 532, left: -10, width: 170, fontFamily: fonts.mono, fontSize: 18, lineHeight: 1.3, color: c.build, textAlign: "center", opacity: p }}>
              {col}
            </div>
          </div>
        );
      })}
    </div>
  );
};

export const C1Slices: React.FC = () => (
  <Scene id="c1-06">
    <C1SlicesBody />
  </Scene>
);
const C1SlicesBody: React.FC = () => {
  const cue = useCue();
  return (
    <StepLayout
      chapter={CH}
      step="slice map"
      color={c.decide}
      active={["shape", "plan"]}
      leftWidth={1040}
      left={<SliceViz layersAt={cue("layers", 5)} vertAt={cue("vertical", 12)} firstAt={cue("first", 17.5)} />}
      right={
        <>
          <DocCard
            path="docs/plans/slice-map.md"
            width={640}
            height={380}
            fontSize={22}
            accent={c.decide}
            lines={[
              { text: "This map replaces the four slices listed there. Those slices were layers (registration, reporting, state, dashboard), and none of them was usable until the last one landed.", at: cue("layers", 5), hl: cue("layers", 5) + 30 },
              { text: "### 1. Walking skeleton: one agent, reporting through the real network path, visible on the board", tone: "h2", at: cue("first", 17.5) },
            ]}
          />
          <LookFor
            at={cue("vertical", 12) + 20}
            width={640}
            color={c.build}
            items={[
              { text: "Each slice is usable end to end", at: cue("vertical", 12) + 20 },
              { text: "Riskiest assumption first", at: cue("first", 17.5) + 20 },
            ]}
          />
        </>
      }
    />
  );
};

export const C1Wiki: React.FC = () => (
  <Scene id="c1-07">
    <C1WikiBody />
  </Scene>
);
const C1WikiBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const gap = cue("gap", 7.2);
  const inv = cue("inv", 14.3);
  const term = cue("term", 18.6);
  return (
    <StepLayout
      chapter={CH}
      step="write it down"
      color={c.record}
      active={["record"]}
      leftWidth={1000}
      left={
        <DocCard
          path="docs/wiki/invariants.md"
          width={1000}
          height={700}
          fontSize={24}
          style={{ ...rise(inn(6, 16)) }}
          lines={[
            { text: "Invariants", tone: "h1" },
            { text: "At revision 5272732 no code exists, so every rule below is a gap: decided but not enforced and not proven.", at: gap, hl: gap + 16 },
            { text: "" },
            { text: "INV-5  An agent is live after an accepted report, stale after 30 s with none, offline after 2 min with none", tone: "h2", at: inv },
            { text: "Enforced by: Slice 2   ·   Status: Gap: not built", tone: "dim", at: inv + 12, hl: inv + 24 },
            { text: "Proof: None (planned: fake-clock tests at each boundary)", tone: "dim", at: inv + 20, hl: inv + 30 },
          ]}
        />
      }
      right={
        <>
          <DocCard
            path="docs/wiki/glossary.md"
            width={660}
            height={300}
            fontSize={23}
            style={{ opacity: inn(term, 14) }}
            lines={[
              { text: "\"Status\" means two things in the sources.", tone: "h2" },
              { text: "One is the state the server works out (live, stale or offline). The other is the free-form status text the agent sends about itself.", hl: term + 20 },
            ]}
          />
          <LookFor
            at={gap + 30}
            width={660}
            color={c.record}
            items={[
              { text: "A rule is true only where code + a test enforce it", at: gap + 30 },
              { text: "Every rule names who enforces it and how it's proven", at: inv + 30 },
              { text: "One word, two meanings → fix the term now", at: term + 30 },
            ]}
          />
        </>
      }
    />
  );
};

export const C1Plan: React.FC = () => (
  <Scene id="c1-08">
    <C1PlanBody />
  </Scene>
);
const C1PlanBody: React.FC = () => {
  const cue = useCue();
  const scope = cue("scope", 2.7);
  const timing = cue("timing", 10);
  const stack = cue("stack", 19.7);
  const done = cue("done", 23.8);
  return (
    <StepLayout
      chapter={CH}
      step="plan one slice"
      color={c.decide}
      active={["plan"]}
      left={
        <Terminal
          title={REPO}
          width={1060}
          height={720}
          fontSize={23}
          prompt="Plan the slice 'register an agent and see its live status' with the plan template. Save it to docs/plans/register-agent.md."
          typeAt={2}
          cps={3}
          skill="shape-change"
          skillAt={scope - 10}
          lines={[
            { text: "Check the scope first. I planned this as slice 1 of the slice map, the walking skeleton. But the wiki glossary uses \"live status\" to mean the live, stale or offline state, which is slice 2.", at: scope, hl: scope + 20 },
            { text: "", at: timing },
            { text: "A timing gap: an agent reporting every 10 s, plus a board refreshing every 5 s, can take up to 15 s to show a status change, which misses the 10 s target.", tone: "q", at: timing, hl: timing + 30 },
            { text: "", at: stack },
            { text: "Tech stack. I suggest Python (FastAPI) with SQLite.", tone: "dim", at: stack },
            { text: "❯ … Stack: TypeScript on Node 22, no web framework, node:test, Server-Sent Events …", tone: "ok", at: stack + 24 },
          ]}
          meta={meta({ min: 2.9, usd: 0.78, extra: "3 turns" })}
          metaAt={done}
        />
      }
      right={
        <DocCard
          path="docs/plans/register-agent.md — ## Slices"
          width={620}
          height={560}
          fontSize={21}
          accent={c.decide}
          style={{ opacity: useIn()(done - 10, 14) }}
          lines={[
            { text: "1. Store, registration and report endpoint. ✅ Done — test/slice1.test.ts, 8 tests passing … Done when node:test shows: …", hl: done + 10 },
            { text: "2. Live dashboard and sample agent. ✅ Done — 5 tests (13 in total) … Done when: …", hl: done + 20 },
            { text: "3. Live / stale / offline. ✅ Done — 6 tests (19 in total). Breaking the 30 s boundary makes 4 of them fail … Done when: …", hl: done + 30 },
            { text: "" },
            { text: "(status filled in later by develop)", tone: "dim" },
          ]}
        />
      }
    />
  );
};

export const C1Compare: React.FC = () => (
  <Scene id="c1-09">
    <C1CompareBody />
  </Scene>
);
const C1CompareBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const base = cue("base", 4.6);
  const diff = cue("diff", 8.3);
  const decided = cue("decided", 15.1);
  const fair = cue("fair", 23.3);
  const Col: React.FC<{ title: string; color: string; rows: { t: string; at: number; strong?: boolean }[] }> = ({ title, color, rows }) => (
    <div style={{ flex: 1, padding: "28px 32px", borderRadius: 18, background: c.panel, border: `1px solid ${c.line}`, borderTop: `4px solid ${color}` }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 22, color, letterSpacing: 1, textTransform: "uppercase" }}>{title}</div>
      {rows.map((r, i) =>
        frame >= r.at ? (
          <div key={i} style={{ fontSize: 30, marginTop: 20, lineHeight: 1.35, color: r.strong ? c.text : c.dim, ...rise(inn(r.at, 12), 8) }}>
            {r.t}
          </div>
        ) : null,
      )}
    </div>
  );
  return (
    <AbsoluteFill>
      <StepLayout
        chapter={CH}
        step="with vs without the skill"
        color={c.prove}
        active={["plan"]}
        left={
          <div style={{ width: 1760 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 22, color: c.dim, marginBottom: 22 }}>
              Same prompt · same repo at b72febb · skills removed and <span style={{ color: c.text }}>--disable-slash-commands</span>
            </div>
            <div style={{ display: "flex", gap: 30 }}>
              <Col
                title="with shape-change"
                color={c.decide}
                rows={[
                  { t: "Same two-listener design, same fake-clock boundary tests", at: base },
                  { t: "3 end-to-end slices, each with its own “done when”", at: diff, strong: true },
                  { t: "3 more questions for the owner", at: diff + 30, strong: true },
                  { t: "Never-reported agent: asked → “never reported”", at: decided + 60, strong: true },
                ]}
              />
              <Col
                title="no skills"
                color={c.dim}
                rows={[
                  { t: "Same two-listener design, same fake-clock boundary tests", at: base },
                  { t: "9 build steps, one “done when” section", at: diff + 50 },
                  { t: "No template: stopped to ask for one first", at: diff + 70 },
                  { t: "Never-reported agent: decided on its own → “offline”", at: decided, strong: true },
                ]}
              />
            </div>
          </div>
        }
      />
      <div style={{ position: "absolute", left: 80, right: 80, bottom: 150, opacity: frame >= fair ? 1 : 0, ...rise(inn(fair, 16)) }}>
        <div style={{ padding: "20px 28px", borderRadius: 14, border: `1.5px dashed ${c.prove}88`, fontSize: 30 }}>
          <span style={{ fontFamily: fonts.mono, color: c.prove, fontSize: 21, marginRight: 14 }}>FAIR CLAIM · ONE RUN = SMOKE TEST</span>
          More structure and more of <b>your</b> decisions — not a different class of plan.
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const C1Develop: React.FC = () => (
  <Scene id="c1-10">
    <C1DevelopBody />
  </Scene>
);
const C1DevelopBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const slices = [
    {
      at: cue("prompt", 2.1),
      n: 1,
      t: "Store, registration, report endpoint",
      tests: "8 / 8",
      quotes: [
        { at: cue("break", 5.7), q: "I also broke the code five ways on purpose … Each break failed the test that covers it.", tone: c.build },
        { at: cue("admit", 11.2), q: "I built with the two \"Proposed, to confirm before building\" choices without asking you.", tone: c.decide },
      ],
      meta: "2.4 min · $0.65",
    },
    {
      at: cue("s2", 16.6),
      n: 2,
      t: "Live dashboard + sample agent",
      tests: "13 / 13",
      quotes: [
        { at: cue("s2", 16.6) + 20, q: "I wrote them first and confirmed all 5 failed (the routes returned 404) before adding any code.", tone: c.build },
        { at: cue("s2", 16.6) + 60, q: "Not checked: I didn't watch the browser page update itself without a reload.", tone: c.dim },
      ],
      meta: "5.9 min · $0.96",
    },
    {
      at: cue("s3", 20.4),
      n: 3,
      t: "Live / stale / offline",
      tests: "19 / 19",
      quotes: [
        { at: cue("s3", 20.4) + 30, q: "Last seen at 08:55:44 … went stale at 08:56:14 and offline at 08:57:44, each pushed within about 1 s.", tone: c.build },
      ],
      meta: "11.7 min · $1.03",
    },
  ];
  return (
    <AbsoluteFill>
      <StepLayout
        chapter={CH}
        step="build, slice by slice"
        color={c.build}
        active={["build"]}
        left={
          <div style={{ width: 1760 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 28, padding: "16px 22px", borderRadius: 12, background: c.panel, border: `1px solid ${c.line}`, ...rise(inn(cue("prompt", 2.1) - 20, 12)) }}>
              <span style={{ color: c.build }}>❯ </span>Build slice <span style={{ color: c.build }}>N</span> of docs/plans/register-agent.md. Prove it with a test, mark it done, stop.
              <Chip color={c.build} solid style={{ marginLeft: 20, fontSize: 20 }}>
                develop
              </Chip>
            </div>
            <div style={{ display: "flex", gap: 26, marginTop: 28 }}>
              {slices.map((s) => (
                <div
                  key={s.n}
                  style={{
                    flex: 1,
                    padding: "24px 26px",
                    borderRadius: 16,
                    background: c.panel,
                    border: `1px solid ${c.line}`,
                    opacity: frame >= s.at ? 1 : 0.15,
                    ...rise(inn(s.at, 14), 10),
                    minHeight: 470,
                  }}
                >
                  <div style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline" }}>
                    <div style={{ fontFamily: fonts.mono, fontSize: 22, color: c.faint }}>SLICE {s.n}</div>
                    <div style={{ fontFamily: fonts.mono, fontSize: 26, color: c.build, fontWeight: 700 }}>{s.tests} ✓</div>
                  </div>
                  <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 32, marginTop: 8 }}>{s.t}</div>
                  {s.quotes.map((q, i) =>
                    frame >= q.at ? (
                      <div key={i} style={{ marginTop: 18, fontFamily: fonts.mono, fontSize: 21, lineHeight: 1.45, color: q.tone, borderLeft: `3px solid ${q.tone}`, paddingLeft: 14, ...rise(inn(q.at, 12), 8) }}>
                        {q.q}
                      </div>
                    ) : null,
                  )}
                  <div style={{ marginTop: 18, fontFamily: fonts.mono, fontSize: 18, color: c.faint, opacity: frame >= cue("plan", 28.4) ? 1 : 0 }}>
                    ✅ marked done in the plan · {s.meta}
                  </div>
                </div>
              ))}
            </div>
          </div>
        }
      />
    </AbsoluteFill>
  );
};

export const C1Diagnose: React.FC = () => (
  <Scene id="c1-11">
    <C1DiagnoseBody />
  </Scene>
);
const C1DiagnoseBody: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const cause = cue("cause", 7);
  const why = cue("why", 14.3);
  const caveat = cue("caveat", 19.7);
  const fix = cue("fix", 30.7);
  const showFix = frame >= fix;
  return (
    <StepLayout
      chapter={CH}
      step="a (planted) bug"
      color={c.fix}
      active={["diagnose", "build"]}
      left={
        showFix ? (
          <Terminal
            key="fix"
            title={REPO}
            width={1060}
            height={720}
            fontSize={22}
            resumed
            prompt="Fix it."
            typeAt={fix}
            cps={0.5}
            skill="develop"
            skillAt={fix + 14}
            lines={[
              { text: "not ok 20 - the production clock is in the thresholds' unit, so silent agents go stale and offline (INV-5)", tone: "bad", at: fix + 24 },
              { text: "  expected: 'stale'   actual: 'live'", tone: "bad", at: fix + 30 },
              { text: "The new test fails on the seconds-based clock for the right reason. Now the fix:", tone: "dim", at: fix + 40 },
              { text: "# pass 20   # fail 0", tone: "ok", at: fix + 60 },
              { text: "Real app: I started the server, registered an agent, sent one report and then stopped reporting. The board showed \"live\" at first and \"stale\" 35 s later.", at: fix + 76, hl: fix + 90 },
            ]}
            meta={meta({ min: 1.6, usd: 0.24, extra: "develop, same session" })}
            metaAt={fix + 90}
          />
        ) : (
          <Terminal
            key="diag"
            title={REPO}
            width={1060}
            height={720}
            fontSize={23}
            prompt="Agents still show online after I kill them. Why?"
            typeAt={cue("prompt", 4) - 30}
            skill="diagnose"
            skillAt={cause - 16}
            lines={[
              { text: "The server clock is in seconds but the timeout thresholds are in milliseconds, so a killed agent won't show as \"stale\" until about 8.3 hours later or \"offline\" until about 33 hours later.", at: cause, hl: cause + 30 },
              { text: "", at: why },
              { text: "Why tests didn't catch it: All 19 tests pass. They build their own clock instead of using the one in main.ts, so this change is invisible to them.", tone: "q", at: why, hl: why + 30 },
              { text: "", at: why + 60 },
              { text: "Remaining uncertainty: I didn't run the full server and kill a live agent.", tone: "dim", at: why + 60 },
              { text: "I haven't changed anything. Do you want me to make the fix and add that test?", tone: "ok", at: why + 80 },
            ]}
            meta={meta({ min: 0.5, usd: 0.22, turns: 7 })}
            metaAt={why + 80}
          />
        )
      }
      right={
        <>
          <Caveat at={caveat} title="Honest caveat">
            Its first command read our commit <span style={{ fontFamily: fonts.mono, color: c.fix }}>“Plant demo bug”</span>. Re-run on a copy with no history: same cause, plus a second symptom in <span style={{ fontFamily: fonts.mono }}>dashboard.html</span>.
          </Caveat>
          <LookFor
            at={cause + 30}
            width={640}
            color={c.fix}
            items={[
              { text: "Says why the tests missed it", at: why + 30 },
              { text: "Changed nothing until asked", at: why + 80 },
              { text: "Fix: a failing test first, then the real app", at: fix + 40 },
            ]}
          />
        </>
      }
    />
  );
};

/** The race the review found, on a timeline. */
const Race: React.FC<{ at: number }> = ({ at }) => {
  const inn = useIn();
  const frame = useCurrentFrame();
  const x = (t: number) => 100 + (t - 29) * 380;
  const ev = [
    { t: 29, label: "headers arrive", sub: "handler copies state: live", col: c.text, d: 0 },
    { t: 30, label: "ticker", sub: "agent → stale", col: c.fix, d: 24 },
    { t: 30.5, label: "body arrives", sub: "decides from the old copy", col: c.decide, d: 48 },
  ];
  return (
    <div style={{ position: "relative", width: 820, height: 300, opacity: frame >= at ? 1 : 0 }}>
      <div style={{ position: "absolute", left: 40, right: 40, top: 120, height: 3, background: c.line2 }} />
      {[29, 30, 30.5].map((t) => (
        <div key={t} style={{ position: "absolute", left: x(t) - 30, top: 136, width: 60, textAlign: "center", fontFamily: fonts.mono, fontSize: 20, color: c.faint }}>
          +{t}s
        </div>
      ))}
      {ev.map((e) => (
        <div key={e.label} style={{ position: "absolute", left: x(e.t) - 85, top: 0, width: 170, textAlign: "center", ...rise(inn(at + e.d, 12), 10) }}>
          <div style={{ fontSize: 26, fontWeight: 700, color: e.col }}>{e.label}</div>
          <div style={{ fontSize: 20, color: c.dim, marginTop: 4 }}>{e.sub}</div>
          <div style={{ width: 16, height: 16, borderRadius: 8, background: e.col, margin: "26px auto 0" }} />
        </div>
      ))}
      <div style={{ position: "absolute", left: 40, right: 40, top: 200, display: "flex", gap: 20, justifyContent: "center", fontFamily: fonts.mono, fontSize: 24, opacity: inn(at + 70, 12) }}>
        <span style={{ color: c.build }}>204 accepted</span>
        <span style={{ color: c.faint }}>·</span>
        <span style={{ color: c.fix }}>state stale</span>
        <span style={{ color: c.faint }}>·</span>
        <span style={{ color: c.dim }}>stateAt says live</span>
      </div>
    </div>
  );
};

export const C1Review: React.FC = () => (
  <Scene id="c1-12">
    <C1ReviewBody />
  </Scene>
);
const C1ReviewBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const p1 = cue("p1", 4.9);
  const repro = cue("repro", 13.1);
  const edits = cue("edits", 21.9);
  return (
    <StepLayout
      chapter={CH}
      step="review vs intent"
      color={c.prove}
      active={["review"]}
      leftWidth={880}
      left={
        <Terminal
          title={REPO}
          width={880}
          height={720}
          fontSize={21}
          cps={3}
          prompt="Review this branch against docs/plans/register-agent.md and the invariants page. The base is the &quot;Install skills pack&quot; commit (ccc1485)."
          typeAt={-60}
          skill="review-change"
          skillAt={4}
          lines={[
            { text: "$ npm test", tone: "tool", at: cue("green", 3.2) - 10 },
            { text: "# tests 20   # pass 20   # fail 0", tone: "ok", at: cue("green", 3.2) },
            { text: "", at: p1 },
            { text: "P1  A report can be accepted while the agent stays stale or offline. handleReport copies the agent's state before it waits for the request body, then decides whether to set the agent live from that old copy.", tone: "bad", at: p1, hl: p1 + 30 },
            { text: "", at: repro },
            { text: "Reproduced with a script: headers sent at +29 s, the tick at +30 s turns the agent stale, body sent at +30.5 s. Result: 204, state stale, but stateAt gives live.", at: repro },
            { text: "", at: edits },
            { text: "P3  The test added in the fix checks serverNow itself, not that main.ts uses it.", tone: "dim", at: edits - 20 },
            { text: "Nothing in the repo was changed.", tone: "ok", at: edits, hl: edits + 10 },
          ]}
          meta={meta({ min: 1.2, usd: 0.49, turns: 18 })}
          metaAt={edits + 20}
        />
      }
      right={
        <>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 46, lineHeight: 1.15, ...rise(inn(cue("green", 3.2), 14)) }}>
            <span style={{ color: c.build }}>20 green tests.</span>
            <br />
            <span style={{ color: c.fix, opacity: inn(p1, 14) }}>One real race nobody planted.</span>
          </div>
          <Race at={repro} />
          <LookFor
            at={edits}
            width={800}
            color={c.prove}
            items={[
              { text: "Each finding: trigger, wrong outcome, location", at: edits },
              { text: "Reproduced, not speculated", at: edits + 20 },
              { text: "Reports only — you decide", at: edits + 40 },
            ]}
          />
        </>
      }
    />
  );
};

export const C1Handoff: React.FC = () => (
  <Scene id="c1-13">
    <C1HandoffBody />
  </Scene>
);
const C1HandoffBody: React.FC = () => {
  const cue = useCue();
  const fresh = cue("fresh", 1.5);
  const missed = cue("missed", 8.8);
  return (
    <StepLayout
      chapter={CH}
      step="handoff"
      color={c.record}
      active={["handoff"]}
      left={
        <Terminal
          title={REPO}
          width={1060}
          height={720}
          fontSize={23}
          prompt="/handoff"
          typeAt={6}
          cps={0.6}
          lines={[
            { text: "This session had no earlier conversation to draw on, so the objective comes from the commits and docs, not from anything the user said.", tone: "q", at: fresh + 10, hl: fresh + 30 },
            { text: "", at: fresh + 40 },
            { text: "Next action", tone: "head", at: fresh + 50 },
            { text: "Plan slice-map slice 3, \"Ordering and restarts\" (INV-6, INV-7), using the shape-change skill.", at: fresh + 60 },
          ]}
          meta="0.6 min · $0.24 — real run · ran by name (/handoff), in a new session"
          metaAt={missed + 20}
        />
      }
      right={
        <>
        <Caveat at={missed} title="What the note missed">
          The P1 race that review-change had just found. The fresh session never saw it.
        </Caveat>
        <Caveat at={cue("lesson", 12.4)} title="Lesson" color={c.record}>
          Run <span style={{ fontFamily: fonts.mono, color: c.record }}>/handoff</span> at the end of the session that did the work, while it still knows what happened.
        </Caveat>
        </>
      }
    />
  );
};
