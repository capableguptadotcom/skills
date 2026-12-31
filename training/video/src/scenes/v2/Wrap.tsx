import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../../kit/Scene";
import { c, fonts, skillColor } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { Takeaway } from "../../kit/v2";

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
