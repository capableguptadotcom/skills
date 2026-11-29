import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { c, fonts } from "./theme";
import { ChapterTag } from "./Scene";
import { MiniMap } from "./FlowMap";
import { rise, useIn } from "./timing";

/** Shared frame for a scene that replays one real session step. */
export const StepLayout: React.FC<{
  chapter: string;
  step: string;
  color: string;
  active: string[];
  left: React.ReactNode;
  right?: React.ReactNode;
  leftWidth?: number;
}> = ({ chapter, step, color, active, left, right, leftWidth = 1060 }) => (
  <AbsoluteFill>
    <ChapterTag chapter={chapter} step={step} color={color} />
    <MiniMap active={active} />
    <div style={{ position: "absolute", left: 80, top: 230, right: 80, bottom: 120, display: "flex", gap: 44 }}>
      <div style={{ width: leftWidth, flex: "none" }}>{left}</div>
      {right ? <div style={{ flex: 1, minWidth: 0, display: "flex", flexDirection: "column", gap: 24 }}>{right}</div> : null}
    </div>
  </AbsoluteFill>
);

/** Big title card at the start of a chapter. */
export const ChapterCard: React.FC<{ n: number; title: string; sub: string; color: string; facts?: { k: string; v: string; at: number }[] }> = ({
  n,
  title,
  sub,
  color,
  facts = [],
}) => {
  const inn = useIn();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "150px 110px" }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 26, color, letterSpacing: 2, ...rise(inn(2, 16)) }}>SCENARIO {n}</div>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 104, lineHeight: 1.02, letterSpacing: -2, marginTop: 18, maxWidth: 1500, ...rise(inn(6, 18)) }}>
        {title}
      </div>
      <div style={{ fontSize: 38, color: c.dim, marginTop: 24, maxWidth: 1400, ...rise(inn(14, 18)) }}>{sub}</div>
      <div style={{ display: "flex", gap: 18, flexWrap: "wrap", marginTop: 60, maxWidth: 1600 }}>
        {facts.map((f) =>
          frame >= f.at ? (
            <div key={f.k} style={{ padding: "16px 22px", borderRadius: 14, background: c.panel, border: `1px solid ${c.line}`, ...rise(inn(f.at, 14), 10) }}>
              <div style={{ fontFamily: fonts.mono, fontSize: 18, color: c.faint, textTransform: "uppercase", letterSpacing: 1 }}>{f.k}</div>
              <div style={{ fontSize: 30, marginTop: 4 }}>{f.v}</div>
            </div>
          ) : null,
        )}
      </div>
    </AbsoluteFill>
  );
};

/** Small metrics line for the terminal footer. */
export const meta = (o: { min: number; usd: number; turns?: number; extra?: string }) =>
  `${o.min.toFixed(1)} min · $${o.usd.toFixed(2)}${o.turns ? ` · ${o.turns} turns` : ""}${o.extra ? ` · ${o.extra}` : ""}  — real run`;

/** A boxed honest note: where the run did not go to plan. */
export const Caveat: React.FC<{ at: number; title?: string; children: React.ReactNode; color?: string }> = ({ at, title = "Didn't go to plan", children, color = c.fix }) => {
  const inn = useIn();
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div style={{ padding: "20px 26px", borderRadius: 14, border: `1.5px dashed ${color}88`, background: `${color}0d`, ...rise(inn(at, 14), 10) }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 19, color, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 8 }}>{title}</div>
      <div style={{ fontSize: 27, lineHeight: 1.4 }}>{children}</div>
    </div>
  );
};
