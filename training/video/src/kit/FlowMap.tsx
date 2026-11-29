import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { c, fonts, Kind } from "./theme";

type Node = { id: string; x: number; y: number; label: string; skill?: string; kind: Kind | "neutral" };

export const NODES: Node[] = [
  { id: "idea", x: 110, y: 470, label: "Idea", kind: "neutral" },
  { id: "shape", x: 390, y: 470, label: "Decide", skill: "shape-change", kind: "decide" },
  { id: "research", x: 390, y: 225, label: "Unknown fact", skill: "research", kind: "decide" },
  { id: "discuss", x: 390, y: 715, label: "Hard trade-off", skill: "simulate-discussion", kind: "decide" },
  { id: "record", x: 670, y: 470, label: "Write it down", skill: "project-wiki", kind: "record" },
  { id: "plan", x: 950, y: 470, label: "Plan one slice", skill: "shape-change", kind: "decide" },
  { id: "build", x: 1230, y: 470, label: "Build + prove", skill: "develop", kind: "build" },
  { id: "diagnose", x: 1230, y: 715, label: "Surprise / bug", skill: "diagnose", kind: "fix" },
  { id: "review", x: 1510, y: 470, label: "Review vs intent", skill: "review-change", kind: "prove" },
  { id: "simplify", x: 1510, y: 715, label: "Hard to read", skill: "simplify-code", kind: "build" },
  { id: "commit", x: 1790, y: 470, label: "Commit + docs", kind: "neutral" },
  { id: "handoff", x: 1790, y: 715, label: "Session ends", skill: "handoff", kind: "record" },
];

const NW = 250;
const NH = 112;

type Edge = { from: string; to: string; dashed?: boolean; d?: string };
export const EDGES: Edge[] = [
  { from: "idea", to: "shape" },
  { from: "shape", to: "record" },
  { from: "record", to: "plan" },
  { from: "plan", to: "build" },
  { from: "build", to: "review" },
  { from: "review", to: "commit" },
  { from: "shape", to: "research", dashed: true },
  { from: "shape", to: "discuss", dashed: true },
  { from: "build", to: "diagnose", dashed: true },
  { from: "review", to: "simplify", dashed: true },
  { from: "commit", to: "handoff", dashed: true },
  // the loop: next slice
  { from: "commit", to: "plan", d: "M 1790 414 C 1790 250, 950 250, 950 414" },
];

const byId = (id: string) => NODES.find((n) => n.id === id)!;
const colorOf = (k: Node["kind"]) => (k === "neutral" ? c.dim : c[k]);

const edgePath = (e: Edge) => {
  if (e.d) return e.d;
  const a = byId(e.from);
  const b = byId(e.to);
  if (a.y === b.y) return `M ${a.x + NW / 2} ${a.y} L ${b.x - NW / 2} ${b.y}`;
  const dir = b.y > a.y ? 1 : -1;
  return `M ${a.x} ${a.y + (dir * NH) / 2} L ${b.x} ${b.y - (dir * NH) / 2}`;
};

type Props = {
  /** frame at which each node appears; nodes missing from the map are shown from frame 0 when `all` */
  reveal?: Record<string, number>;
  all?: boolean;
  active?: string[];
  activeAt?: number;
  /** dim everything except `active` */
  focus?: boolean;
  style?: React.CSSProperties;
  showSkills?: boolean;
  loopLabelAt?: number;
};

export const FlowMap: React.FC<Props> = ({ reveal = {}, all, active = [], activeAt = 0, focus, style, showSkills = true, loopLabelAt }) => {
  const frame = useCurrentFrame();
  const at = (id: string) => reveal[id] ?? (all ? -100 : Infinity);
  const p = (id: string) =>
    interpolate(frame, [at(id), at(id) + 16], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const act = interpolate(frame, [activeAt, activeAt + 14], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });

  return (
    <svg viewBox="-60 150 2040 660" style={{ width: "100%", ...style }}>
      <defs>
        <marker id="arr" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
          <path d="M 0 0 L 10 5 L 0 10 z" fill={c.line2} />
        </marker>
      </defs>
      {EDGES.map((e, i) => {
        const pe = Math.min(p(e.from), p(e.to));
        const dim = focus && !(active.includes(e.from) && active.includes(e.to)) ? 1 - 0.7 * act : 1;
        return (
          <path
            key={i}
            d={edgePath(e)}
            fill="none"
            stroke={e.d ? c.build : c.line2}
            strokeWidth={e.d ? 3 : 2.5}
            strokeDasharray={e.dashed ? "8 8" : e.d ? "1400" : "600"}
            strokeDashoffset={e.dashed ? 0 : (e.d ? 1400 : 600) * (1 - pe)}
            opacity={(e.dashed ? pe : pe > 0 ? 1 : 0) * dim * (e.d ? 0.8 : 1)}
            markerEnd="url(#arr)"
          />
        );
      })}
      {loopLabelAt !== undefined ? (
        <text
          x={1370}
          y={282}
          textAnchor="middle"
          fill={c.build}
          fontFamily={fonts.mono}
          fontSize={24}
          opacity={interpolate(frame, [loopLabelAt, loopLabelAt + 15], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}
        >
          next slice ↺
        </text>
      ) : null}
      {NODES.map((n) => {
        const pn = p(n.id);
        if (pn <= 0) return null;
        const isActive = active.includes(n.id);
        const col = colorOf(n.kind);
        const dim = focus && !isActive ? 1 - 0.7 * act : 1;
        const glow = isActive ? act : 0;
        return (
          <g key={n.id} opacity={pn * dim} transform={`translate(${n.x} ${n.y + (1 - pn) * 16})`}>
            {glow > 0 ? (
              <rect x={-NW / 2 - 8} y={-NH / 2 - 8} width={NW + 16} height={NH + 16} rx={22} fill="none" stroke={col} strokeWidth={3} opacity={glow * 0.9} />
            ) : null}
            <rect
              x={-NW / 2}
              y={-NH / 2}
              width={NW}
              height={NH}
              rx={16}
              fill={isActive ? `${col}26` : c.panel}
              stroke={col}
              strokeOpacity={n.kind === "neutral" ? 0.5 : 0.8}
              strokeWidth={2}
            />
            <text
              x={0}
              y={n.skill && showSkills ? -8 : 9}
              textAnchor="middle"
              fill={c.text}
              fontFamily={fonts.body}
              fontWeight={600}
              fontSize={26}
            >
              {n.label}
            </text>
            {n.skill && showSkills ? (
              <text x={0} y={28} textAnchor="middle" fill={col} fontFamily={fonts.mono} fontSize={19}>
                {n.skill}
              </text>
            ) : null}
          </g>
        );
      })}
    </svg>
  );
};

/** Small "you are here" map for the top-right corner of a scene. */
export const MiniMap: React.FC<{ active: string[] }> = ({ active }) => (
  <div
    style={{
      position: "absolute",
      right: 60,
      top: 40,
      width: 520,
      padding: "6px 8px",
      borderRadius: 14,
      background: "rgba(10,14,19,.75)",
      border: `1px solid ${c.line}`,
    }}
  >
    <FlowMap all active={active} focus showSkills={false} />
  </div>
);
