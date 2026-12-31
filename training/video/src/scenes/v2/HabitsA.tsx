import React from "react";
import { Scene } from "../../kit/Scene";
import { c, fonts, skillColor } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { Takeaway, WordCard } from "../../kit/v2";

/* ---------- local helpers ---------- */

/** Visible from `a` (fade in) until `b` (fade out). */
const useVis = () => {
  const inn = useIn();
  return (a: number, b?: number) => inn(a, 14) * (b === undefined ? 1 : 1 - inn(b, 12));
};

const SkillChip: React.FC<{ s: string; byName?: boolean; tagP?: number; style?: React.CSSProperties }> = ({ s, byName, tagP = 1, style }) => (
  <span
    style={{
      position: "relative",
      display: "inline-flex",
      whiteSpace: "nowrap",
      fontFamily: fonts.mono,
      fontSize: 26,
      fontWeight: 700,
      padding: "6px 16px",
      borderRadius: 10,
      color: skillColor(s),
      background: `${skillColor(s)}1f`,
      border: `1.5px solid ${skillColor(s)}66`,
      ...style,
    }}
  >
    {s}
    {byName ? (
      <span
        style={{
          position: "absolute",
          right: -12,
          top: -16,
          fontFamily: fonts.mono,
          fontSize: 16,
          fontWeight: 700,
          padding: "2px 8px",
          borderRadius: 6,
          color: c.bg,
          background: c.text,
          opacity: tagP,
          transform: `scale(${0.6 + 0.4 * tagP})`,
        }}
      >
        by name
      </span>
    ) : null}
  </span>
);

/* ---------- v2-h0: the loop ---------- */

type Node = { title: string; kind: "decide" | "record" | "build" | "prove" | "fix"; cue: string; skills: string[] };
const NODES: Node[] = [
  { title: "Decide", kind: "decide", cue: "1", skills: ["shape-change", "research", "simulate-discussion", "deepen-prompt"] },
  { title: "Write it down", kind: "record", cue: "2", skills: ["project-wiki", "handoff"] },
  { title: "Build one thin slice", kind: "build", cue: "3", skills: ["simplify-code"] },
  { title: "Prove it works", kind: "prove", cue: "4", skills: ["review-change", "map-states"] },
  { title: "Investigate", kind: "fix", cue: "5", skills: ["diagnose"] },
];
const BY_NAME = new Set(["handoff", "simulate-discussion", "deepen-prompt"]);
const COL_W = 332;
const COL_GAP = 30;
const COL_X0 = 72;
const COL_Y = 320;
const COL_H = 410;
const colX = (i: number) => COL_X0 + i * (COL_W + COL_GAP);

export const V2Loop: React.FC = () => (
  <Scene id="v2-h0">
    <LoopBody />
  </Scene>
);

const LoopBody: React.FC = () => {
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const vis = useVis();

  const tRound = cue("round");
  const tSkills = cue("skills");
  const tDont = cue("dont");
  const arc = inn(tRound, 30);
  const tagAt = word("few", 17);

  // return arc: from the top of "Prove" back to the top of "Decide"
  const x1 = colX(3) + COL_W / 2;
  const x0 = colX(0) + COL_W / 2;
  const arcD = `M ${x1} ${COL_Y - 8} C ${x1} ${COL_Y - 150}, ${x0} ${COL_Y - 150}, ${x0} ${COL_Y - 14}`;

  let chipN = 0;
  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 56, fontFamily: fonts.mono, fontSize: 24, letterSpacing: 2, color: c.faint, ...rise(inn(0, 14)) }}>
        FIVE HABITS <span style={{ color: c.line2 }}>/</span> <span style={{ color: c.text }}>THE LOOP</span>
      </div>

      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <defs>
          <marker id="h0arrow" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
            <path d="M 0 0 L 10 5 L 0 10 z" fill={c.dim} />
          </marker>
        </defs>
        <path d={arcD} fill="none" stroke={c.dim} strokeWidth={3.5} pathLength={1} strokeDasharray={1} strokeDashoffset={1 - arc} markerEnd={arc > 0.97 ? "url(#h0arrow)" : undefined} />
      </svg>
      <div
        style={{
          position: "absolute",
          left: (x0 + x1) / 2 - 300,
          width: 600,
          top: COL_Y - 156,
          textAlign: "center",
          fontFamily: fonts.mono,
          fontSize: 26,
          color: c.dim,
          opacity: inn(tRound + 20, 14),
        }}
      >
        ↺ again, for the next slice
      </div>

      {NODES.map((n, i) => {
        const at = cue(n.cue);
        const p = inn(at, 16);
        const col = c[n.kind];
        const side = i === 4;
        return (
          <React.Fragment key={n.title}>
            {i > 0 && i < 4 ? (
              <div style={{ position: "absolute", left: colX(i) - COL_GAP + 2, top: COL_Y + 40, fontSize: 30, color: c.faint, opacity: p }}>→</div>
            ) : null}
            {side ? (
              <div style={{ position: "absolute", left: colX(i) - 20, width: COL_W + 40, top: COL_Y - 70, textAlign: "center", fontFamily: fonts.mono, fontSize: 20, lineHeight: 1.3, color: c.fix, opacity: p }}>
                WHEN SOMETHING
                <br />
                SURPRISES YOU
              </div>
            ) : null}
            <div
              style={{
                position: "absolute",
                left: colX(i),
                top: COL_Y,
                width: COL_W,
                height: COL_H,
                boxSizing: "border-box",
                padding: "22px 20px 22px",
                borderRadius: 18,
                background: c.panel,
                border: side ? `2px dashed ${col}aa` : `1.5px solid ${col}88`,
                borderTop: side ? `2px dashed ${col}aa` : `6px solid ${col}`,
                boxShadow: "0 20px 50px rgba(0,0,0,.4)",
                ...rise(p, 26),
              }}
            >
              <div style={{ fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color: col }}>{side ? "STEP OUT" : `HABIT ${i + 1}`}</div>
              <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 42, lineHeight: 1.08, marginTop: 8, minHeight: 92 }}>{n.title}</div>
              <div style={{ display: "flex", flexDirection: "column", alignItems: "flex-start", gap: 20, marginTop: 14 }}>
                {n.skills.map((s) => {
                  const k = chipN++;
                  const cp = inn(tSkills + 6 + k * 4, 12);
                  return (
                    <div key={s} style={{ opacity: cp, transform: `translateY(${(1 - cp) * -30}px) scale(${0.9 + 0.1 * cp})`, transformOrigin: "left center" }}>
                      <SkillChip s={s} byName={BY_NAME.has(s)} tagP={inn(tagAt + 4, 12)} style={{ fontSize: 22, padding: "5px 12px" }} />
                    </div>
                  );
                })}
              </div>
            </div>
          </React.Fragment>
        );
      })}

      <WordCard
        at={word("skills", 12) + 4}
        until={tDont}
        term="Skill"
        def="A folder of instructions that teaches the agent one job."
        color={c.prove}
        style={{ position: "absolute", left: 72, top: 770, width: 700 }}
      />

      {/* each skill refuses part of the job */}
      <div style={{ position: "absolute", left: 72, top: 772, display: "flex", flexDirection: "column", gap: 22 }}>
        {[
          { s: "shape-change", what: "writes code", at: word("planning", 22) },
          { s: "review-change", what: "edits files", at: word("review", 24) },
        ].map((r) => (
          <div key={r.s} style={{ display: "flex", alignItems: "center", gap: 22, ...rise(vis(r.at), 16) }}>
            <SkillChip s={r.s} style={{ fontSize: 30 }} />
            <span style={{ fontSize: 44, fontWeight: 700, color: c.fix }}>✗</span>
            <span style={{ fontSize: 40, color: c.dim, textDecoration: "line-through", textDecorationColor: c.fix }}>{r.what}</span>
          </div>
        ))}
      </div>

      <div style={{ position: "absolute", left: 880, top: 770, width: 970 }}>
        <Takeaway at={word("boundary", 26)} color={c.prove} style={{ fontSize: 60 }}>
          The boundary keeps the agent <span style={{ color: c.prove }}>from running ahead of you.</span>
        </Takeaway>
      </div>
    </>
  );
};
