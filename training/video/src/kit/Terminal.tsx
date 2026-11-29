import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { c, fonts, skillColor } from "./theme";
import { useIn } from "./timing";

export type TLine = {
  text: string;
  /** scene frame at which the line appears */
  at: number;
  tone?: "out" | "dim" | "tool" | "ok" | "bad" | "head" | "q";
  /** highlight this line from `hl` onwards */
  hl?: number;
};

type Props = {
  title: string;
  prompt: string;
  typeAt: number;
  /** characters per frame */
  cps?: number;
  skill?: string;
  skillAt?: number;
  lines: TLine[];
  meta?: string;
  metaAt?: number;
  width?: number;
  height?: number;
  fontSize?: number;
  style?: React.CSSProperties;
  /** marks the prompt as a reply in an ongoing session */
  resumed?: boolean;
};

const toneColor = (t: TLine["tone"]) =>
  ({
    out: c.text,
    dim: c.dim,
    tool: c.faint,
    ok: c.build,
    bad: c.fix,
    head: c.text,
    q: c.decide,
  })[t ?? "out"];

export const Terminal: React.FC<Props> = ({
  title,
  prompt,
  typeAt,
  cps = 1.6,
  skill,
  skillAt,
  lines,
  meta,
  metaAt,
  width = 1100,
  height = 760,
  fontSize = 25,
  style,
  resumed,
}) => {
  const frame = useCurrentFrame();
  const inn = useIn();
  const typed = Math.max(0, Math.floor((frame - typeAt) * cps));
  const shown = prompt.slice(0, typed);
  const typing = typed < prompt.length && frame >= typeAt;
  const caret = frame % 30 < 16;
  const visible = lines.filter((l) => frame >= l.at);
  const lineH = fontSize * 1.5;
  const bodyH = height - 64 - 54;
  const charsPerRow = Math.floor((width - 80) / (fontSize * 0.6));
  const rowsOf = (s: string) => Math.max(1, Math.ceil(s.length / charsPerRow));
  const contentH =
    (rowsOf(prompt) + 1) * lineH +
    (skill ? lineH * 1.5 : 0) +
    visible.reduce((n, l) => n + rowsOf(l.text) * lineH * inn(l.at, 8), 0);
  const scroll = Math.max(0, contentH - bodyH + lineH);

  return (
    <div
      style={{
        width,
        height,
        background: c.panel,
        border: `1px solid ${c.line}`,
        borderRadius: 18,
        boxShadow: "0 30px 80px rgba(0,0,0,.45)",
        overflow: "hidden",
        display: "flex",
        flexDirection: "column",
        fontFamily: fonts.mono,
        ...style,
      }}
    >
      <div
        style={{
          height: 64,
          display: "flex",
          alignItems: "center",
          gap: 12,
          padding: "0 24px",
          borderBottom: `1px solid ${c.line}`,
          background: c.panel2,
          color: c.dim,
          fontSize: 21,
        }}
      >
        <span style={{ width: 14, height: 14, borderRadius: 7, background: "#3a4756" }} />
        <span style={{ width: 14, height: 14, borderRadius: 7, background: "#3a4756" }} />
        <span style={{ width: 14, height: 14, borderRadius: 7, background: "#3a4756" }} />
        <span style={{ marginLeft: 14 }}>{title}</span>
        {resumed ? <span style={{ marginLeft: "auto", color: c.faint }}>same session</span> : null}
      </div>
      <div style={{ flex: 1, position: "relative", overflow: "hidden" }}>
        <div style={{ position: "absolute", left: 0, right: 0, top: 0, padding: "22px 30px", translate: `0px ${-scroll}px` }}>
          <div style={{ fontSize, lineHeight: 1.5, color: c.text, whiteSpace: "pre-wrap" }}>
            <span style={{ color: c.build }}>❯ </span>
            <span style={{ color: c.text, fontWeight: 500 }}>{shown}</span>
            {typing || (frame >= typeAt && typed >= prompt.length && visible.length === 0 && caret) ? (
              <span style={{ background: c.text, opacity: caret ? 0.85 : 0, marginLeft: 2 }}>&nbsp;</span>
            ) : null}
          </div>
          {skill && skillAt !== undefined && frame >= skillAt ? (
            <div
              style={{
                marginTop: 14,
                marginBottom: 6,
                display: "inline-flex",
                alignItems: "center",
                gap: 12,
                fontSize: fontSize * 0.92,
                color: c.faint,
                opacity: inn(skillAt, 10),
              }}
            >
              <span style={{ color: skillColor(skill) }}>⏺</span>
              <span>Skill(</span>
              <span
                style={{
                  color: c.bg,
                  background: skillColor(skill),
                  padding: "2px 12px",
                  borderRadius: 8,
                  fontWeight: 700,
                  scale: `${interpolate(inn(skillAt, 12), [0, 1], [1.25, 1])}`,
                }}
              >
                {skill}
              </span>
              <span>)</span>
            </div>
          ) : null}
          <div style={{ marginTop: 10 }}>
            {visible.map((l, i) => {
              const hl = l.hl !== undefined && frame >= l.hl ? inn(l.hl, 10) : 0;
              return (
                <div
                  key={i}
                  style={{
                    fontSize,
                    lineHeight: 1.5,
                    color: toneColor(l.tone),
                    fontWeight: l.tone === "head" ? 700 : 400,
                    whiteSpace: "pre-wrap",
                    opacity: inn(l.at, 8),
                    background: `rgba(245,181,68,${0.16 * hl})`,
                    boxShadow: hl ? `inset 4px 0 0 rgba(245,181,68,${hl})` : undefined,
                    paddingLeft: hl ? 12 * hl : 0,
                    borderRadius: 4,
                  }}
                >
                  {l.text || " "}
                </div>
              );
            })}
          </div>
        </div>
      </div>
      <div
        style={{
          height: 54,
          borderTop: `1px solid ${c.line}`,
          display: "flex",
          alignItems: "center",
          padding: "0 24px",
          fontSize: 20,
          color: c.faint,
          opacity: meta && metaAt !== undefined ? inn(metaAt, 12) : 0,
        }}
      >
        {meta}
      </div>
    </div>
  );
};

/** Spread lines evenly from `start`, `gap` frames apart. */
export const stagger = (texts: (string | Omit<TLine, "at">)[], start: number, gap = 4): TLine[] =>
  texts.map((t, i) => (typeof t === "string" ? { text: t, at: start + i * gap } : { ...t, at: start + i * gap }));
