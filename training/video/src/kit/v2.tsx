import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { c, fonts, skillColor } from "./theme";
import { rise, useIn } from "./timing";

/** A plain-language definition that pops up the first time a word is said. */
export const WordCard: React.FC<{
  at: number;
  until?: number;
  term: string;
  def: string;
  color?: string;
  style?: React.CSSProperties;
}> = ({ at, until, term, def, color = c.prove, style }) => {
  const frame = useCurrentFrame();
  const inn = useIn();
  const p = inn(at, 14);
  const out = until === undefined ? 1 : 1 - inn(until, 12);
  if (frame < at) return null;
  return (
    <div
      style={{
        width: 560,
        padding: "20px 26px 22px",
        borderRadius: 16,
        background: "rgba(18,26,35,.94)",
        border: `1px solid ${c.line2}`,
        borderLeft: `5px solid ${color}`,
        boxShadow: "0 24px 70px rgba(0,0,0,.5)",
        ...rise(p * out, 18),
        ...style,
      }}
    >
      <div style={{ fontFamily: fonts.mono, fontSize: 17, letterSpacing: 2, color: c.faint }}>NEW WORD</div>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 44, color, marginTop: 4 }}>{term}</div>
      <div style={{ fontSize: 29, lineHeight: 1.35, color: c.text, marginTop: 6 }}>{def}</div>
    </div>
  );
};

/** Header for a habit scene: "HABIT 3 OF 5" and its name. */
export const HabitHeader: React.FC<{ n: number; title: string; color: string; skills: string[] }> = ({ n, title, color, skills }) => {
  const inn = useIn();
  return (
    <div style={{ position: "absolute", left: 80, top: 56, right: 80, display: "flex", alignItems: "baseline", gap: 26, ...rise(inn(0, 16)) }}>
      <span style={{ fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color }}>HABIT {n} OF 5</span>
      <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 46 }}>{title}</span>
      <span style={{ flex: 1 }} />
      {skills.map((s) => (
        <span key={s} style={{ fontFamily: fonts.mono, fontSize: 20, fontWeight: 700, color: skillColor(s), padding: "4px 12px", borderRadius: 8, background: `${skillColor(s)}1f`, border: `1.5px solid ${skillColor(s)}55` }}>
          {s}
        </span>
      ))}
    </div>
  );
};

/** The one line to remember from a scene. */
export const Takeaway: React.FC<{ at: number; children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ at, children, color = c.decide, style }) => {
  const inn = useIn();
  const p = inn(at, 20);
  return (
    <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 62, lineHeight: 1.08, letterSpacing: -1, ...rise(p, 30), ...style }}>
      <span style={{ display: "block", fontFamily: fonts.mono, fontWeight: 500, fontSize: 20, letterSpacing: 3, color, marginBottom: 14 }}>REMEMBER</span>
      {children}
    </div>
  );
};

/** Linear 0→1 between two frames, clamped. */
export const span = (frame: number, a: number, b: number) =>
  interpolate(frame, [a, b], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
