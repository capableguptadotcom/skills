import React from "react";
import { useCurrentFrame } from "remotion";
import { c, fonts } from "./theme";
import { rise, useIn } from "./timing";

export type DocLine = { text: string; at?: number; hl?: number; tone?: "h1" | "h2" | "li" | "dim" | "code" | "add" | "del" | "q" };

const lineStyle = (t: DocLine["tone"], fs: number): React.CSSProperties => {
  switch (t) {
    case "h1":
      return { fontFamily: fonts.display, fontWeight: 700, fontSize: fs * 1.45, marginTop: 4, marginBottom: 6 };
    case "h2":
      return { fontFamily: fonts.display, fontWeight: 700, fontSize: fs * 1.12, marginTop: 14, color: c.text };
    case "dim":
      return { color: c.dim };
    case "code":
      return { fontFamily: fonts.mono, fontSize: fs * 0.88, color: c.dim };
    case "add":
      return { fontFamily: fonts.mono, fontSize: fs * 0.88, color: c.build, background: "rgba(61,220,151,.08)" };
    case "del":
      return { fontFamily: fonts.mono, fontSize: fs * 0.88, color: c.fix, background: "rgba(255,107,90,.08)" };
    case "q":
      return { color: c.decide };
    default:
      return {};
  }
};

/** A file shown as a document card: path in the header, lightly styled lines. */
export const DocCard: React.FC<{
  path: string;
  lines: DocLine[];
  width?: number;
  height?: number;
  fontSize?: number;
  accent?: string;
  style?: React.CSSProperties;
  badge?: string;
}> = ({ path, lines, width = 760, height = 760, fontSize = 25, accent = c.record, style, badge }) => {
  const frame = useCurrentFrame();
  const inn = useIn();
  return (
    <div
      style={{
        width,
        height,
        background: c.panel,
        border: `1px solid ${c.line}`,
        borderTop: `3px solid ${accent}`,
        borderRadius: 16,
        overflow: "hidden",
        boxShadow: "0 30px 80px rgba(0,0,0,.4)",
        display: "flex",
        flexDirection: "column",
        ...style,
      }}
    >
      <div
        style={{
          padding: "16px 24px",
          fontFamily: fonts.mono,
          fontSize: 20,
          color: c.dim,
          borderBottom: `1px solid ${c.line}`,
          display: "flex",
          justifyContent: "space-between",
        }}
      >
        <span>{path}</span>
        {badge ? <span style={{ color: accent }}>{badge}</span> : null}
      </div>
      <div style={{ padding: "18px 28px", fontSize, lineHeight: 1.45, overflow: "hidden" }}>
        {lines.map((l, i) => {
          const at = l.at ?? 0;
          if (frame < at) return null;
          const hl = l.hl !== undefined ? inn(l.hl, 10) : 0;
          return (
            <div
              key={i}
              style={{
                ...lineStyle(l.tone, fontSize),
                ...rise(inn(at, 12), 10),
                whiteSpace: "pre-wrap",
                borderRadius: 4,
                background: hl ? `rgba(245,181,68,${0.16 * hl})` : lineStyle(l.tone, fontSize).background,
                boxShadow: hl ? `inset 4px 0 0 rgba(245,181,68,${hl})` : undefined,
                paddingLeft: hl ? 12 * hl : 0,
              }}
            >
              {l.tone === "li" ? <span style={{ color: accent }}>• </span> : null}
              {l.text || " "}
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** "What to look at" callout. */
export const LookFor: React.FC<{ at: number; title?: string; items: { text: string; at: number }[]; color?: string; style?: React.CSSProperties; width?: number }> = ({
  at,
  title = "What to look at",
  items,
  color = c.decide,
  style,
  width = 640,
}) => {
  const inn = useIn();
  const frame = useCurrentFrame();
  if (frame < at) return null;
  return (
    <div
      style={{
        width,
        padding: "24px 30px",
        borderRadius: 16,
        background: `linear-gradient(180deg, ${color}14, ${color}08)`,
        border: `1.5px solid ${color}55`,
        ...rise(inn(at, 16)),
        ...style,
      }}
    >
      <div style={{ fontFamily: fonts.mono, fontSize: 21, color, letterSpacing: 1.2, textTransform: "uppercase", marginBottom: 14 }}>
        {title}
      </div>
      {items.map((it, i) =>
        frame >= it.at ? (
          <div key={i} style={{ display: "flex", gap: 14, fontSize: 29, lineHeight: 1.35, marginTop: i ? 14 : 0, ...rise(inn(it.at, 12), 10) }}>
            <span style={{ color, fontWeight: 700 }}>→</span>
            <span>{it.text}</span>
          </div>
        ) : null,
      )}
    </div>
  );
};

export const Stat: React.FC<{ label: string; value: string; color?: string; at: number }> = ({ label, value, color = c.text, at }) => {
  const inn = useIn();
  return (
    <div style={{ ...rise(inn(at, 14), 12) }}>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 64, color, lineHeight: 1 }}>{value}</div>
      <div style={{ fontFamily: fonts.mono, fontSize: 20, color: c.dim, marginTop: 8, textTransform: "uppercase", letterSpacing: 1 }}>{label}</div>
    </div>
  );
};
