import React from "react";
import { AbsoluteFill, interpolate, useCurrentFrame } from "remotion";
import { c, fonts, skillColor } from "../kit/theme";
import { rise, useCue, useIn } from "../kit/timing";
import { Chip, H1, Scene } from "../kit/Scene";
import { FlowMap } from "../kit/FlowMap";

const CODE = [
  "export async function registerAgent(req: Req) {",
  "  const body = await readJson(req);",
  "  if (!body.name) return badRequest('name required');",
  "  const agent = store.insert({ ...body, status: 'registered' });",
  "  return created(agent);",
  "}",
  "router.post('/agents', registerAgent);",
  "export function statusOf(a: Agent, now: number) {",
  "  const age = now - a.lastSeen;",
  "  if (age < STALE_MS) return 'online';",
  "  return age < OFFLINE_MS ? 'stale' : 'offline';",
  "}",
];

export const S01Cold: React.FC = () => (
  <Scene id="s01-cold">
    <S01Body />
  </Scene>
);

const S01Body: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const inn = useIn();
  const fast = cue("fast", 2.4);
  const slow = cue("slow", 6);
  const lines = Math.floor(interpolate(frame, [fast, slow], [0, 1000], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }));
  const streamFade = 1 - 0.75 * inn(slow, 20);
  const cards = [
    { k: "decide", at: cue("decide", 8), t: "Deciding what to build", s: "who it's for · what success means · the riskiest assumption" },
    { k: "record", at: cue("coherent", 9.5), t: "Keeping the design coherent", s: "terms · rules · decisions that outlive the chat" },
    { k: "prove", at: cue("prove", 11), t: "Proving that it works", s: "a check that could fail, run at this revision" },
  ] as const;
  return (
    <AbsoluteFill style={{ padding: "120px 110px" }}>
      <H1 style={{ ...rise(inn(6, 20)), maxWidth: 1300 }}>
        The slow part isn't <span style={{ color: c.dim }}>the code</span> anymore.
      </H1>
      <div style={{ display: "flex", gap: 60, marginTop: 70, flex: 1 }}>
        <div
          style={{
            width: 760,
            height: 560,
            borderRadius: 16,
            background: c.panel,
            border: `1px solid ${c.line}`,
            overflow: "hidden",
            position: "relative",
            opacity: frame >= fast - 6 ? streamFade : 0,
          }}
        >
          <div style={{ position: "absolute", left: 28, right: 28, top: 20 - ((frame - fast) * 9) % (CODE.length * 36), fontFamily: fonts.mono, fontSize: 22, lineHeight: "36px", color: c.dim }}>
            {[...CODE, ...CODE, ...CODE, ...CODE].map((l, i) => (
              <div key={i} style={{ whiteSpace: "pre" }}>
                {l}
              </div>
            ))}
          </div>
          <div
            style={{
              position: "absolute",
              right: 24,
              bottom: 20,
              padding: "10px 18px",
              borderRadius: 10,
              background: c.bg,
              border: `1px solid ${c.line2}`,
              fontFamily: fonts.mono,
              fontSize: 30,
              color: c.build,
            }}
          >
            {lines.toLocaleString("en-US")} lines
          </div>
        </div>
        <div style={{ display: "flex", flexDirection: "column", gap: 26, flex: 1, justifyContent: "center" }}>
          {cards.map((x) => (
            <div
              key={x.k}
              style={{
                padding: "26px 32px",
                borderRadius: 16,
                background: c.panel,
                border: `1px solid ${c[x.k]}55`,
                borderLeft: `6px solid ${c[x.k]}`,
                ...rise(inn(x.at, 16)),
                opacity: frame >= x.at ? 1 : 0,
              }}
            >
              <div style={{ fontFamily: fonts.display, fontSize: 44, fontWeight: 700 }}>{x.t}</div>
              <div style={{ fontSize: 26, color: c.dim, marginTop: 8 }}>{x.s}</div>
            </div>
          ))}
        </div>
      </div>
    </AbsoluteFill>
  );
};

export const S02Skill: React.FC = () => (
  <Scene id="s02-skill">
    <S02Body />
  </Scene>
);

const TREE = [
  { t: "skills/shape-change/", d: 0, col: c.decide },
  { t: "SKILL.md", d: 1, note: "the job, in numbered steps" },
  { t: "references/exploration.md", d: 1, note: "loaded only when needed" },
  { t: "references/design.md", d: 1 },
  { t: "assets/plan.md", d: 1, note: "the template it fills in" },
];

const S02Body: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const inn = useIn();
  const folder = cue("folder", 1.5);
  const pick = cue("pick", 6);
  const name = cue("name", 11);
  const boundary = cue("boundary", 14);
  return (
    <AbsoluteFill style={{ padding: "110px 110px" }}>
      <H1 style={{ fontSize: 76, ...rise(inn(4, 18)) }}>A skill teaches the agent one job.</H1>
      <div style={{ display: "flex", gap: 56, marginTop: 56 }}>
        {/* left: folder + description */}
        <div style={{ width: 820 }}>
          <div style={{ padding: "26px 30px", borderRadius: 16, background: c.panel, border: `1px solid ${c.line}`, fontFamily: fonts.mono, fontSize: 25, ...rise(inn(folder, 16)) }}>
            {TREE.map((r, i) => (
              <div key={i} style={{ display: "flex", gap: 16, paddingLeft: r.d * 34, lineHeight: "44px", opacity: inn(folder + 6 + i * 5, 10) }}>
                <span style={{ color: r.col ?? c.text }}>{r.d ? "├─ " : ""}{r.t}</span>
                {r.note ? <span style={{ color: c.faint, fontFamily: fonts.body, fontSize: 22, whiteSpace: "nowrap" }}>{r.note}</span> : null}
              </div>
            ))}
          </div>
          <div
            style={{
              marginTop: 26,
              padding: "22px 28px",
              borderRadius: 16,
              background: `${c.decide}10`,
              border: `1px solid ${c.decide}44`,
              ...rise(inn(pick, 16)),
              opacity: frame >= pick ? 1 : 0,
            }}
          >
            <div style={{ fontFamily: fonts.mono, fontSize: 19, color: c.decide, marginBottom: 10 }}>description: — what the agent matches on</div>
            <div style={{ fontSize: 25, lineHeight: 1.45, color: c.text }}>
              Use when someone wants to <b>think through an idea</b>, <b>choose a design or architecture</b>, settle domain terms, or <b>get a plan before any code is written</b>. … <span style={{ color: c.dim }}>Not for building a change that is already agreed.</span>
            </div>
          </div>
        </div>
        {/* right: how it gets picked */}
        <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 24 }}>
          <div style={{ opacity: frame >= pick + 20 ? 1 : 0, ...rise(inn(pick + 20, 16)) }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 20, color: c.faint, marginBottom: 10 }}>YOU TYPE</div>
            <div style={{ padding: "18px 22px", borderRadius: 12, background: c.panel, border: `1px solid ${c.line}`, fontFamily: fonts.mono, fontSize: 24 }}>
              <span style={{ color: c.build }}>❯ </span>I want to build a platform for managing AI agents. Grill me before we design anything.
            </div>
            <div style={{ marginTop: 14, display: "flex", alignItems: "center", gap: 14, fontSize: 24, color: c.dim, opacity: inn(pick + 40, 12) }}>
              agent picks <Chip color={skillColor("shape-change")} solid>shape-change</Chip>
            </div>
          </div>
          <div style={{ opacity: frame >= name ? 1 : 0, ...rise(inn(name, 16)) }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 20, color: c.faint, marginBottom: 10 }}>BY NAME ONLY</div>
            <div style={{ display: "flex", gap: 14 }}>
              <Chip color={c.record}>/handoff</Chip>
              <Chip color={c.decide}>/simulate-discussion</Chip>
            </div>
          </div>
          <div style={{ opacity: frame >= boundary ? 1 : 0, ...rise(inn(boundary, 16)), padding: "20px 24px", borderRadius: 14, border: `1px dashed ${c.line2}` }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 20, color: c.faint, marginBottom: 10 }}>## Boundaries — shape-change/SKILL.md</div>
            <div style={{ fontSize: 25, lineHeight: 1.45 }}>“Planning, design and interviews do not authorize production edits, tracker updates or implementation.”</div>
          </div>
        </div>
      </div>
    </AbsoluteFill>
  );
};

const PACK = [
  { k: "decide", s: "shape-change", p: "Decisions and a plan in verifiable slices, before any code", auto: true },
  { k: "decide", s: "research", p: "A cited answer from primary sources", auto: true },
  { k: "decide", s: "simulate-discussion", p: "Opposing views on a decision, and what would settle it", auto: false },
  { k: "decide", s: "deepen-prompt", p: "A task rewritten with better evidence and a check that could fail", auto: false },
  { k: "record", s: "project-wiki", p: "Map, glossary, rules and decision records, in the repo", auto: true },
  { k: "record", s: "handoff", p: "A continuation note for the next session", auto: false },
  { k: "build", s: "develop", p: "The agreed change, with evidence that it works", auto: true },
  { k: "build", s: "simplify-code", p: "Clearer scoped code with behavior unchanged", auto: true },
  { k: "prove", s: "review-change", p: "Evidence-backed findings and coverage gaps, no edits", auto: true },
  { k: "fix", s: "diagnose", p: "A cause backed by a reproduction and rejected alternatives", auto: true },
] as const;

export const S03Pack: React.FC = () => (
  <Scene id="s03-pack">
    <S03Body />
  </Scene>
);

const S03Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const groupAt: Record<string, number> = {
    decide: cue("decide", 3),
    record: cue("record", 7),
    build: cue("build", 10),
    prove: cue("prove", 13),
    fix: cue("fix", 15),
  };
  const labels: Record<string, string> = { decide: "DECIDE", record: "WRITE IT DOWN", build: "BUILD", prove: "CHECK", fix: "INVESTIGATE" };
  const groups = ["decide", "record", "build", "prove", "fix"] as const;
  return (
    <AbsoluteFill style={{ padding: "100px 110px" }}>
      <H1 style={{ fontSize: 76, ...rise(inn(4, 18)) }}>The pack</H1>
      <div style={{ display: "flex", gap: 22, marginTop: 36, alignItems: "flex-start" }}>
        {groups.map((g) => (
          <div key={g} style={{ flex: g === "decide" ? 1.25 : 1, opacity: frame >= groupAt[g] ? 1 : 0, ...rise(inn(groupAt[g], 16)) }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 22, letterSpacing: 1.5, color: c[g], borderBottom: `3px solid ${c[g]}`, paddingBottom: 10, marginBottom: 18 }}>{labels[g]}</div>
            {PACK.filter((x) => x.k === g).map((x) => (
              <div key={x.s} style={{ padding: "14px 18px", borderRadius: 14, background: c.panel, border: `1px solid ${c.line}`, marginBottom: 12 }}>
                <div style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 25, color: c[g], display: "flex", gap: 10, alignItems: "center", flexWrap: "wrap" }}>
                  {x.s}
                </div>
                <div style={{ fontSize: 21, color: c.dim, marginTop: 6, lineHeight: 1.3 }}>{x.p}</div>
                <div style={{ fontFamily: fonts.mono, fontSize: 16, color: c.faint, marginTop: 6 }}>{x.auto ? "picked automatically" : "by name"}</div>
              </div>
            ))}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};

export const S04Loop: React.FC = () => (
  <Scene id="s04-loop">
    <S04Body />
  </Scene>
);

const S04Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const side = cue("side", 9);
  const bug = cue("bug", 30);
  const reveal = {
    idea: cue("idea", 2),
    shape: cue("shape", 4),
    research: side,
    discuss: side + 30,
    record: cue("record", 13),
    plan: cue("plan", 17),
    build: cue("build", 22),
    review: cue("review", 24),
    commit: cue("commit", 27),
    diagnose: bug,
    simplify: bug + 20,
    handoff: cue("handoff", 33),
  };
  return (
    <AbsoluteFill style={{ padding: "100px 0 0 0" }}>
      <H1 style={{ fontSize: 70, paddingLeft: 110, ...rise(inn(4, 18)) }}>One loop, per slice</H1>
      <div style={{ marginTop: 40 }}>
        <FlowMap reveal={reveal} loopLabelAt={cue("loop", 29)} />
      </div>
    </AbsoluteFill>
  );
};

export const S05Questions: React.FC = () => (
  <Scene id="s05-questions">
    <S05Body />
  </Scene>
);

const S05Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const qs = [
    { at: cue("q1", 3), q: "Is it decided?", no: "Not ready to build.", s: ["shape-change", "research", "simulate-discussion"], k: "decide" },
    { at: cue("q2", 6), q: "Is it written down?", no: "The next session starts from nothing.", s: ["project-wiki", "handoff"], k: "record" },
    { at: cue("q3", 10), q: "Can I prove it?", no: "You don't know it works.", s: ["develop", "review-change", "diagnose"], k: "prove" },
  ] as const;
  const then = cue("then", 14);
  return (
    <AbsoluteFill style={{ padding: "110px 110px" }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 24, color: c.faint, letterSpacing: 1.5, ...rise(inn(4, 16)) }}>BEFORE EVERY PROMPT</div>
      <div style={{ display: "flex", flexDirection: "column", gap: 34, marginTop: 40 }}>
        {qs.map((x, i) => (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 40, opacity: frame >= x.at ? 1 - 0.55 * inn(then, 20) : 0, ...rise(inn(x.at, 16)) }}>
            <div style={{ fontFamily: fonts.display, fontSize: 30, color: c[x.k], width: 60 }}>{i + 1}</div>
            <div style={{ width: 760 }}>
              <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 80, lineHeight: 1 }}>{x.q}</div>
              <div style={{ fontSize: 30, color: c.dim, marginTop: 12 }}>If not: {x.no}</div>
            </div>
            <div style={{ display: "flex", gap: 12, flexWrap: "wrap", opacity: inn(x.at + 25, 14) }}>
              {x.s.map((s) => (
                <Chip key={s} color={skillColor(s)}>
                  {s}
                </Chip>
              ))}
            </div>
          </div>
        ))}
      </div>
      <div style={{ marginTop: 60, fontSize: 36, color: c.text, opacity: frame >= then ? 1 : 0, ...rise(inn(then + 10, 16)) }}>
        Next: real sessions. <span style={{ color: c.dim }}>Every prompt typed, every output as it came back.</span>
      </div>
    </AbsoluteFill>
  );
};
