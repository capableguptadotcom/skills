import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../../kit/Scene";
import { c, fonts, skillColor } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { Takeaway } from "../../kit/v2";

/* ------------------------------------------------------------------ */
/* v2-w1: same loop, different door                                    */
/* ------------------------------------------------------------------ */

type NodeId = "read" | "decide" | "write" | "build" | "prove";
const NODE_POS: Record<Exclude<NodeId, "read">, { x: number; y: number; label: string; col: string }> = {
  decide: { x: 150, y: 70, label: "Decide", col: c.decide },
  write: { x: 410, y: 70, label: "Write it down", col: c.record },
  build: { x: 410, y: 240, label: "Build", col: c.build },
  prove: { x: 150, y: 240, label: "Prove", col: c.prove },
};
const NW = 210;
const NH = 62;

/** A small copy of the loop. `entry` glows with an "enter here" arrow once `at` has passed. */
const MiniLoop: React.FC<{ entry: NodeId; at: number; withRead?: boolean }> = ({ entry, at, withRead }) => {
  const inn = useIn();
  const p = inn(at, 18);
  const pulse = 0.5 + 0.5 * Math.sin((useCurrentFrame() - at) / 6);
  const arrows: [number, number, number, number][] = [
    [150 + NW / 2 + 6, 70, 410 - NW / 2 - 6, 70],
    [410, 70 + NH / 2 + 6, 410, 240 - NH / 2 - 6],
    [410 - NW / 2 - 6, 240, 150 + NW / 2 + 6, 240],
    [150, 240 - NH / 2 - 6, 150, 70 + NH / 2 + 6],
  ];
  const node = (id: NodeId, x: number, y: number, label: string, col: string, w = NW) => {
    const on = id === entry;
    return (
      <div
        key={id}
        style={{
          position: "absolute",
          left: x - w / 2,
          top: y - NH / 2,
          width: w,
          height: NH,
          borderRadius: 14,
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 27,
          color: on && p > 0.5 ? c.bg : col,
          background: on ? `color-mix(in srgb, ${col} ${Math.round(p * 100)}%, ${c.panel})` : c.panel,
          border: `2px solid ${on ? col : `${col}66`}`,
          boxShadow: on ? `0 0 ${(20 + 16 * pulse) * p}px ${col}aa` : "none",
          opacity: on ? 1 : 1 - 0.45 * p,
        }}
      >
        {label}
      </div>
    );
  };
  const e = entry === "read" ? { x: 150, y: -40 } : NODE_POS[entry];
  return (
    <div style={{ position: "relative", width: 560, height: 310 }}>
      <svg width={560} height={310} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
        <defs>
          <marker id="mh" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto">
            <path d="M0,0 L10,5 L0,10 z" fill={c.line2} />
          </marker>
        </defs>
        {arrows.map(([x1, y1, x2, y2], i) => (
          <line key={i} x1={x1} y1={y1} x2={x2} y2={y2} stroke={c.line2} strokeWidth={3} markerEnd="url(#mh)" />
        ))}
        {withRead ? <line x1={150} y1={-40 + NH / 2 + 4} x2={150} y2={70 - NH / 2 - 6} stroke={c.line2} strokeWidth={3} markerEnd="url(#mh)" /> : null}
      </svg>
      {withRead ? node("read", 150, -40, "Read the docs", c.dim, 230) : null}
      {(Object.keys(NODE_POS) as (keyof typeof NODE_POS)[]).map((k) => node(k, NODE_POS[k].x, NODE_POS[k].y, NODE_POS[k].label, NODE_POS[k].col))}
      {/* enter here: a badge on top of the entry node */}
      <div
        style={{
          position: "absolute",
          left: e.x,
          top: e.y - NH / 2 - 34,
          transform: `translateX(-50%) scale(${0.8 + 0.2 * p})`,
          padding: "3px 12px",
          borderRadius: 8,
          fontFamily: fonts.mono,
          fontSize: 18,
          fontWeight: 700,
          letterSpacing: 1,
          whiteSpace: "nowrap",
          color: c.bg,
          background: c.text,
          opacity: p,
        }}
      >
        ENTER HERE ▼
      </div>
    </div>
  );
};

const Callout: React.FC<{ at: number; children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ at, children, color = c.line2, style }) => {
  const inn = useIn();
  return (
    <div
      style={{
        padding: "14px 18px",
        borderRadius: 12,
        background: c.panel,
        border: `1px solid ${c.line}`,
        borderLeft: `4px solid ${color}`,
        fontSize: 25,
        lineHeight: 1.3,
        ...rise(inn(at, 14), 14),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

const Big: React.FC<{ n: string; color: string; children: React.ReactNode }> = ({ n, color, children }) => (
  <div style={{ display: "flex", alignItems: "baseline", gap: 14 }}>
    <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 46, color, minWidth: 52, textAlign: "right" }}>{n}</span>
    <span>{children}</span>
  </div>
);

export const V2Where: React.FC = () => (
  <Scene id="v2-w1">
    <WhereBody />
  </Scene>
);

const WhereBody: React.FC = () => {
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const tNew = cue("new");
  const tInh = cue("inherited");
  const tDoc = cue("documented");
  const tGit = cue("git");
  const dim = 1 - 0.8 * inn(tGit, 16);

  const COLS = [
    { title: "New project", sub: "AgentBoard", at: tNew },
    { title: "Inherited codebase", sub: "payment_service", at: tInh },
    { title: "Documented codebase", sub: "Screen AI", at: tDoc },
  ];

  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 56, fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color: c.faint, ...rise(inn(0, 14)) }}>
        WHERE YOU START <span style={{ color: c.line2 }}>/</span> <span style={{ color: c.text }}>SAME LOOP, DIFFERENT DOOR</span>
      </div>

      <div style={{ position: "absolute", left: 80, top: 130, right: 80, display: "flex", gap: 40, opacity: dim }}>
        {COLS.map((col, i) => (
          <div key={i} style={{ width: 560, ...rise(inn(i * 6 + 4, 16)) }}>
            <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 36, color: inn(col.at, 12) > 0.5 ? c.text : c.dim }}>{col.title}</div>
            <div style={{ fontFamily: fonts.mono, fontSize: 22, color: c.faint, marginTop: 2 }}>{col.sub}</div>
            <div style={{ marginTop: i === 2 ? 116 : 52 }}>
              <MiniLoop entry={i === 0 ? "decide" : i === 1 ? "write" : "read"} at={i === 0 ? word("decide", 5) : i === 1 ? word("write", 11) : word("reading", 29)} withRead={i === 2} />
            </div>
          </div>
        ))}
      </div>

      {/* callouts under each loop */}
      <div style={{ position: "absolute", left: 80, top: 610, right: 80, display: "flex", gap: 40, opacity: dim }}>
        <div style={{ width: 560 }}>
          <Callout at={word("questions", 7)} color={c.decide}>
            Nothing to read yet, so <b style={{ color: c.decide }}>the questions are everything.</b>
          </Callout>
        </div>
        <div style={{ width: 560, display: "flex", flexDirection: "column", gap: 12 }}>
          <Callout at={word("observed", 14)} color={c.record} style={{ fontFamily: fonts.mono, fontSize: 22 }}>
            <span style={{ color: c.record }}>&gt; Status:</span> Observed from code, not accepted.
          </Callout>
          <Callout at={word("eleven", 17)} color={c.build}>
            <Big n="11" color={c.build}>rules the code enforces</Big>
            <div style={{ opacity: inn(word("sixteen", 19), 12) }}>
              <Big n="16" color={c.fix}>promised by docs, not enforced</Big>
            </div>
            <div style={{ marginTop: 10, paddingTop: 10, borderTop: `1px solid ${c.line}`, fontSize: 24, opacity: inn(word("unknown", 25), 12) }}>
              Owner of each rule: <b style={{ color: c.decide }}>Unknown</b> <span style={{ color: c.dim }}>(no source names one)</span>
            </div>
          </Callout>
        </div>
        <div style={{ width: 560 }}>
          <Callout at={word("six", 31)} color={c.prove}>
            <Big n="6" color={c.prove}>questions answered by the docs</Big>
            <div style={{ opacity: inn(word("three", 35), 12) }}>
              <Big n="3" color={c.decide}>asked: the choices really ours</Big>
            </div>
          </Callout>
        </div>
      </div>

      {/* docs count only if committed */}
      <GitWarning at={tGit} word={word} />
    </>
  );
};

const GitWarning: React.FC<{ at: number; word: (w: string, a?: number) => number }> = ({ at, word }) => {
  const inn = useIn();
  const p = inn(at + 4, 18);
  const laptop = inn(word("laptop", 41), 14);
  return (
    <div
      style={{
        position: "absolute",
        left: 360,
        top: 250,
        width: 1200,
        padding: "34px 44px 40px",
        borderRadius: 22,
        background: c.panel2,
        border: `2px solid ${c.fix}`,
        boxShadow: "0 40px 100px rgba(0,0,0,.6)",
        ...rise(p, 30),
      }}
    >
      <div style={{ fontFamily: fonts.mono, fontSize: 20, letterSpacing: 3, color: c.fix }}>ONE WARNING</div>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 56, marginTop: 6 }}>Docs count only if they're committed.</div>
      <div style={{ display: "flex", gap: 60, marginTop: 34, alignItems: "flex-start" }}>
        {/* laptop */}
        <div style={{ flex: 1, opacity: 0.35 + 0.65 * laptop }}>
          <svg width={240} height={150} viewBox="0 0 240 150">
            <rect x={30} y={10} width={180} height={112} rx={8} fill={c.panel} stroke={c.dim} strokeWidth={4} />
            <rect x={60} y={34} width={70} height={10} rx={3} fill={c.record} />
            <rect x={60} y={54} width={110} height={8} rx={3} fill={c.line2} />
            <rect x={60} y={70} width={96} height={8} rx={3} fill={c.line2} />
            <rect x={60} y={86} width={104} height={8} rx={3} fill={c.line2} />
            <rect x={6} y={124} width={228} height={16} rx={6} fill={c.dim} />
          </svg>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 14 }}>Docs on one laptop</div>
          <div style={{ fontSize: 25, color: c.fix, marginTop: 4 }}>For everyone else, and every new session, they don't exist.</div>
        </div>
        {/* repo */}
        <div style={{ flex: 1 }}>
          <svg width={240} height={150} viewBox="0 0 240 150">
            <rect x={20} y={10} width={200} height={130} rx={14} fill={c.panel} stroke={c.build} strokeWidth={4} />
            <line x1={70} y1={40} x2={70} y2={110} stroke={c.build} strokeWidth={6} />
            <path d="M70 70 C 110 70, 150 60, 150 40" stroke={c.build} strokeWidth={6} fill="none" />
            <circle cx={70} cy={40} r={11} fill={c.panel} stroke={c.build} strokeWidth={6} />
            <circle cx={70} cy={110} r={11} fill={c.panel} stroke={c.build} strokeWidth={6} />
            <circle cx={150} cy={40} r={11} fill={c.panel} stroke={c.build} strokeWidth={6} />
          </svg>
          <div style={{ fontSize: 28, fontWeight: 600, marginTop: 14 }}>Docs committed to the repository</div>
          <div style={{ fontSize: 25, color: c.build, marginTop: 4 }}>Everyone, and every agent session, reads the same thing.</div>
        </div>
      </div>
    </div>
  );
};

/* ------------------------------------------------------------------ */
/* v2-c1: cheat sheet                                                  */
/* ------------------------------------------------------------------ */

const ROWS = [
  { cue: "r1", habit: "Decide", skill: "shape-change", col: c.decide, type: ["Grill me before we design anything."], good: "One question at a time, each with a recommendation." },
  { cue: "r2", habit: "Write it down", skill: "project-wiki", col: c.record, type: ["Write the project wiki.", "Record these decisions."], good: "It says “unknown” instead of guessing." },
  { cue: "r3", habit: "Plan", skill: "shape-change", col: c.build, type: ["Plan slice 1 into a file."], good: "Every slice ends in “done when”." },
  { cue: "r4", habit: "Build", skill: "no skill needed", col: c.build, type: ["Build slice 1, prove it, mark it done, stop."], good: "A test that failed before it passed." },
  { cue: "r5", habit: "Review", skill: "review-change", col: c.prove, type: ["Review my branch against the plan."], good: "Findings with a location and evidence. No edits." },
  { cue: "r6", habit: "Bug", skill: "diagnose", col: c.fix, type: ["Describe what you saw, and ask why."], good: "It reproduces the bug before it explains it." },
];

export const V2Cheat: React.FC = () => (
  <Scene id="v2-c1">
    <CheatBody />
  </Scene>
);

const CheatBody: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const tThree = cue("three");
  const starts = ROWS.map((r) => cue(r.cue));
  const goodAt = ROWS.map((r, i) => word("good", starts[i] / 30 - 0.5));
  const current = starts.reduce((acc, s, i) => (frame >= s ? i : acc), -1);
  const settle = inn(tThree, 16);

  const QS = [
    { q: "Is it decided?", w: "decided", col: c.decide },
    { q: "Is it written down?", w: "written", col: c.record },
    { q: "Can I prove it?", w: "prove", col: c.prove },
  ];

  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 46, right: 80, display: "flex", alignItems: "baseline", gap: 26, ...rise(inn(0, 16)) }}>
        <span style={{ fontFamily: fonts.mono, fontSize: 24, letterSpacing: 2, color: c.decide }}>CHEAT SHEET</span>
        <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 50 }}>What to type, and what good looks like</span>
      </div>

      <div style={{ position: "absolute", left: 60, top: 140, width: 1800 }}>
        <div style={{ display: "flex", height: 38, alignItems: "center", fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color: c.faint, padding: "0 22px", borderBottom: `1px solid ${c.line}` }}>
          <span style={{ width: 300 }}>HABIT</span>
          <span style={{ width: 860 }}>YOU TYPE</span>
          <span style={{ flex: 1 }}>GOOD SIGN</span>
        </div>
        {ROWS.map((r, i) => {
          const p = inn(starts[i], 14);
          const g = inn(goodAt[i], 14);
          const on = i === current && settle < 1;
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                height: 103,
                padding: "0 22px",
                borderBottom: `1px solid ${c.line}`,
                background: on ? `${r.col}14` : "transparent",
                boxShadow: on ? `inset 5px 0 0 ${r.col}` : "none",
                ...rise(p, 14),
              }}
            >
              <div style={{ width: 300 }}>
                <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 36, lineHeight: 1.1, color: r.col }}>{r.habit}</div>
                <div style={{ fontFamily: fonts.mono, fontSize: 22, color: skillColor(r.skill), opacity: 0.85, marginTop: 2 }}>{r.skill}</div>
              </div>
              <div style={{ width: 860, paddingRight: 24, fontFamily: fonts.mono, fontSize: 28, lineHeight: 1.35 }}>
                {r.type.map((t, k) => (
                  <div key={k}>
                    <span style={{ color: c.build }}>› </span>
                    {t}
                  </div>
                ))}
              </div>
              <div style={{ flex: 1, fontSize: 30, lineHeight: 1.25, color: c.text, opacity: g, display: "flex", gap: 14 }}>
                <span style={{ color: c.build }}>✓</span>
                <span>{r.good}</span>
              </div>
            </div>
          );
        })}
      </div>

      {/* three questions */}
      <div
        style={{
          position: "absolute",
          left: 60,
          top: 830,
          width: 1800,
          height: 110,
          borderRadius: 20,
          background: c.panel2,
          border: `2px solid ${c.line2}`,
          display: "flex",
          alignItems: "center",
          gap: 26,
          padding: "0 28px",
          ...rise(settle, 20),
        }}
      >
        <span style={{ fontFamily: fonts.mono, fontSize: 22, lineHeight: 1.2, letterSpacing: 2, color: c.faint, width: 205, flex: "none" }}>
          BEFORE
          <br />
          EVERY PROMPT
        </span>
        {QS.map((q) => {
          const lit = inn(word(q.w, 41), 12);
          return (
            <span
              key={q.q}
              style={{
                flex: 1,
                textAlign: "center",
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 42,
                padding: "12px 0",
                borderRadius: 14,
                color: lit > 0.5 ? c.bg : q.col,
                background: `color-mix(in srgb, ${q.col} ${Math.round(lit * 100)}%, ${c.panel})`,
                border: `2px solid ${q.col}`,
              }}
            >
              {q.q}
            </span>
          );
        })}
      </div>
    </>
  );
};

/* ------------------------------------------------------------------ */
/* v2-c2: close                                                        */
/* ------------------------------------------------------------------ */

const HABITS = [
  { t: "Decide", w: "decide", col: c.decide },
  { t: "Write it down", w: "write", col: c.record },
  { t: "Build thin", w: "build", col: c.build },
  { t: "Prove it", w: "prove", col: c.prove },
  { t: "Investigate", w: "investigate", col: c.fix },
];

export const V2Close: React.FC = () => (
  <Scene id="v2-c2">
    <CloseBody />
  </Scene>
);

const CloseBody: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const tReport = cue("report");
  const tEnd = cue("end");
  const tLast = cue("last");
  // the install and report panels are gone before the habit pills arrive, so they never overlap
  const top = 1 - inn(tEnd, 8);
  const pills = inn(tEnd + 6, 10);
  const CMD = "npx skills add capableguptadotcom/skills --copy --agent claude-code codex -y";
  const typed = CMD.slice(0, Math.max(0, Math.floor((frame - 14) * 2.4)));
  const ASK = [
    { t: "What you asked", w: "asked" },
    { t: "What it did", w: "did" },
    { t: "What should have happened", w: "happened" },
  ];

  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 56, fontFamily: fonts.mono, fontSize: 24, letterSpacing: 2, color: c.faint, ...rise(inn(0, 14)) }}>
        GET STARTED <span style={{ color: c.line2 }}>/</span> <span style={{ color: c.build }}>INSTALL, USE, REPORT</span>
      </div>

      {/* install */}
      <div style={{ position: "absolute", left: 60, top: 140, width: 1020, ...rise(inn(4, 16) * top) }}>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 50, marginBottom: 20 }}>Install it in each repository</div>
        <div style={{ padding: "30px 34px", borderRadius: 18, background: "#06090D", border: `1px solid ${c.line2}`, fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.5, minHeight: 330 }}>
          <span style={{ color: c.build }}>$ </span>
          {typed}
          <span style={{ opacity: typed.length < CMD.length && frame % 30 < 15 ? 1 : 0, color: c.dim }}>▍</span>
          <div style={{ color: c.dim, marginTop: 26, fontSize: 28, opacity: inn(word("commit", 2), 12) }}>
            # then commit <span style={{ color: c.text }}>.claude/skills/</span>, <span style={{ color: c.text }}>.agents/skills/</span> and <span style={{ color: c.text }}>skills-lock.json</span>
          </div>
        </div>
        <div style={{ fontSize: 32, color: c.dim, marginTop: 24, opacity: inn(word("team", 3), 12) }}>
          The whole team gets the same version with <span style={{ fontFamily: fonts.mono, color: c.text }}>git pull</span>.
        </div>
      </div>

      {/* report */}
      <div
        style={{
          position: "absolute",
          left: 1130,
          top: 140,
          width: 730,
          minHeight: 560,
          padding: "36px 40px 40px",
          borderRadius: 20,
          background: c.panel,
          border: `1px solid ${c.line}`,
          borderTop: `4px solid ${c.fix}`,
          ...rise(inn(tReport, 16) * top, 24),
        }}
      >
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 48, lineHeight: 1.1 }}>A skill did the wrong thing?</div>
        <div style={{ fontSize: 34, color: c.dim, marginTop: 12 }}>Tell the maintainers:</div>
        {ASK.map((a, i) => (
          <div key={a.t} style={{ display: "flex", gap: 22, alignItems: "baseline", marginTop: 30, fontSize: 40, fontWeight: 600, lineHeight: 1.2, ...rise(inn(word(a.w, 7), 12), 10) }}>
            <span style={{ fontFamily: fonts.display, color: c.fix, fontSize: 46 }}>{i + 1}</span>
            {a.t}
          </div>
        ))}
      </div>

      {/* the five habits */}
      <div style={{ position: "absolute", left: 60, right: 60, top: 230, display: "flex", gap: 28, justifyContent: "center", opacity: pills }}>
        {HABITS.map((h) => {
          const lit = inn(word(h.w, 10.5), 12);
          return (
            <div
              key={h.t}
              style={{
                flex: "none",
                textAlign: "center",
                padding: "32px 40px",
                borderRadius: 22,
                whiteSpace: "nowrap",
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 44,
                color: lit > 0.5 ? c.bg : h.col,
                background: `color-mix(in srgb, ${h.col} ${Math.round(lit * 100)}%, ${c.panel})`,
                border: `2px solid ${h.col}`,
                boxShadow: lit > 0.5 ? `0 0 44px ${h.col}55` : "none",
                scale: `${0.92 + 0.08 * lit}`,
              }}
            >
              {h.t}
            </div>
          );
        })}
      </div>

      <div style={{ position: "absolute", left: 80, right: 80, top: 630, textAlign: "center" }}>
        <Takeaway at={tLast} color={c.build} style={{ fontSize: 88 }}>
          Code is the cheap part now.
          <br />
          <span style={{ color: c.build }}>These habits are the job.</span>
        </Takeaway>
      </div>
    </>
  );
};
