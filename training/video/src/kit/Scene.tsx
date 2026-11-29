import React from "react";
import { AbsoluteFill, Sequence, useCurrentFrame, useVideoConfig } from "remotion";
import { Audio } from "@remotion/media";
import { c, fonts } from "./theme";
import { asset, LEAD_IN, SceneIdProvider, useIn, vo } from "./timing";

type Group = { text: [string, number, number][]; start: number; end: number };

const groupWords = (words: [string, number, number][]): Group[] => {
  const groups: Group[] = [];
  let cur: [string, number, number][] = [];
  const flush = () => {
    if (!cur.length) return;
    groups.push({ text: cur, start: cur[0][1], end: cur[cur.length - 1][2] });
    cur = [];
  };
  for (const w of words) {
    cur.push(w);
    const alpha = cur.filter((x) => /[A-Za-z0-9]/.test(x[0])).length;
    if (/^[.!?]$/.test(w[0]) || (alpha >= 11 && /^[,;:—]$/.test(w[0])) || alpha >= 14) flush();
  }
  flush();
  return groups;
};

const Captions: React.FC<{ id: string }> = ({ id }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const entry = vo[id];
  if (!entry) return null;
  const t = (frame - LEAD_IN) / fps;
  const groups = groupWords(entry.words);
  const g = groups.find((x, i) => t >= x.start - 0.05 && (t < (groups[i + 1]?.start ?? x.end + 0.6) - 0.05));
  if (!g) return null;
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 34,
        display: "flex",
        justifyContent: "center",
        pointerEvents: "none",
      }}
    >
      <div
        style={{
          maxWidth: 1500,
          padding: "10px 24px",
          borderRadius: 12,
          background: "rgba(5,8,12,.72)",
          fontFamily: fonts.body,
          fontSize: 31,
          fontWeight: 500,
          lineHeight: 1.35,
          textAlign: "center",
        }}
      >
        {g.text.map(([w, s], i) => {
          const punct = /^[^A-Za-z0-9"'(]/.test(w);
          return (
            <span key={i} style={{ color: t >= s ? c.text : c.faint }}>
              {i > 0 && !punct ? " " : ""}
              {w}
            </span>
          );
        })}
      </div>
    </div>
  );
};

export const Backdrop: React.FC = () => (
  <AbsoluteFill
    style={{
      background: `radial-gradient(1200px 700px at 70% 20%, #132131 0%, ${c.bg} 60%)`,
    }}
  >
    <AbsoluteFill
      style={{
        backgroundImage: `linear-gradient(${c.line}22 1px, transparent 1px), linear-gradient(90deg, ${c.line}22 1px, transparent 1px)`,
        backgroundSize: "48px 48px",
        maskImage: "radial-gradient(1400px 900px at 50% 40%, black 30%, transparent 85%)",
      }}
    />
  </AbsoluteFill>
);

export const ChapterTag: React.FC<{ chapter: string; step?: string; color?: string }> = ({ chapter, step, color = c.dim }) => {
  const inn = useIn();
  return (
    <div
      style={{
        position: "absolute",
        left: 80,
        top: 56,
        display: "flex",
        alignItems: "center",
        gap: 16,
        fontFamily: fonts.mono,
        fontSize: 22,
        letterSpacing: 1,
        textTransform: "uppercase",
        color: c.faint,
        opacity: inn(0, 14),
      }}
    >
      <span style={{ width: 10, height: 10, borderRadius: 5, background: color }} />
      <span>{chapter}</span>
      {step ? (
        <>
          <span style={{ color: c.line2 }}>/</span>
          <span style={{ color }}>{step}</span>
        </>
      ) : null}
    </div>
  );
};

/** One narrated scene: backdrop, narration audio, captions and the scene's visuals. */
export const Scene: React.FC<{ id: string; children: React.ReactNode; captions?: boolean }> = ({ id, children, captions = true }) => (
  <SceneIdProvider id={id}>
    <AbsoluteFill style={{ fontFamily: fonts.body, color: c.text }}>
      <Backdrop />
      {children}
      {vo[id] ? (
        <Sequence from={LEAD_IN} layout="none">
          <Audio src={asset(`vo/${id}.mp3`)} />
        </Sequence>
      ) : null}
      {captions ? <Captions id={id} /> : null}
    </AbsoluteFill>
  </SceneIdProvider>
);

export const H1: React.FC<{ children: React.ReactNode; style?: React.CSSProperties }> = ({ children, style }) => (
  <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 92, lineHeight: 1.04, letterSpacing: -1.5, ...style }}>
    {children}
  </div>
);

export const Chip: React.FC<{ color: string; children: React.ReactNode; style?: React.CSSProperties; solid?: boolean }> = ({
  color,
  children,
  style,
  solid,
}) => (
  <span
    style={{
      display: "inline-flex",
      alignItems: "center",
      gap: 10,
      fontFamily: fonts.mono,
      fontSize: 24,
      fontWeight: 700,
      padding: "6px 16px",
      borderRadius: 10,
      color: solid ? c.bg : color,
      background: solid ? color : `${color}1f`,
      border: `1.5px solid ${color}66`,
      ...style,
    }}
  >
    {children}
  </span>
);
