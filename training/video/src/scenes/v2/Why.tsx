import React from "react";
import { Scene } from "../../kit/Scene";
import { c, fonts } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { Takeaway, WordCard } from "../../kit/v2";

// Real questions from the AgentBoard grilling (captures/new-project, steps 01a–01e).
// `spoken` ones appear on the word that says them; `code` marks the ones the code card points back to.
type Leaf = { q: string; spoken?: string; code?: number };
const LEAVES: Leaf[] = [
  { q: "Live = running, or working?", spoken: "live" },
  { q: "Who is this for?" },
  { q: "When is an agent stale?", code: 0 },
  { q: "How fresh must the board be?", spoken: "fresh" },
  { q: "When is it offline?", code: 1 },
  { q: "Whose clock do we trust?" },
  { q: "What if an agent restarts?", spoken: "restarts" },
  { q: "Agents that never reported?", code: 2 },
  { q: "Alerts, or just a dashboard?" },
  { q: "Who can see the board?", spoken: "see" },
  { q: "Who writes the agent code?" },
  { q: "History, or latest only?" },
];

const CX = 960;
const CY = 520;
const RX = 690;
const RY = 330;
const pos = (i: number) => {
  const a = ((-90 + i * 30) * Math.PI) / 180;
  return { x: CX + RX * Math.cos(a), y: CY + RY * Math.sin(a) };
};

// Lines from AgentBoard's src/state.ts, each one a decision from the tree.
const CODE: { text: string; tag?: string; word?: string }[] = [
  { text: 'export type State = "live" | "stale" | "offline";' },
  { text: "" },
  { text: "export const STALE_AFTER_MS = 30_000;", tag: "When is an agent stale?", word: "thirty" },
  { text: "export const OFFLINE_AFTER_MS = 120_000;", tag: "When is it offline?", word: "two" },
  { text: "" },
  { text: "for (const a of store.list()) {" },
  { text: "  if (!a.lastReport) continue;", tag: "Agents that never reported?", word: "skip" },
  { text: "  const next = stateAt(a.lastReport.receivedAt, now);" },
];

export const V2Questions: React.FC = () => (
  <Scene id="v2-p2">
    <QuestionsBody />
  </Scene>
);

const QuestionsBody: React.FC = () => {
  const cue = useCue();
  const word = useWord();
  const inn = useIn();

  const tTree = cue("tree");
  const tCount = cue("count");
  const tCode = cue("code");
  const tDesign = cue("design");
  const tYou = cue("you");

  const leafAt = (l: Leaf, i: number) => {
    if (l.spoken) return word(l.spoken, l.spoken === "live" ? 7 : 0);
    // the unspoken ones burst out while "a dozen decisions" is said
    const rank = LEAVES.filter((x) => !x.spoken).indexOf(l);
    return tCount + 6 + rank * 3;
  };

  // the tree shrinks to the left when the code card arrives, and comes back to the middle at the end
  const shrink = inn(tCode, 24);
  const scale = 1 - 0.5 * shrink;
  const dx = -485 * shrink;
  const codeLit = (k: number) => {
    const line = CODE.find((x, i) => x.tag && CODE.filter((y) => y.tag).indexOf(x) === k);
    return line?.word ? inn(word(line.word, 20), 10) : 0;
  };
  const codeOut = 1 - inn(tDesign, 14);
  const allGold = inn(tYou, 20);

  return (
    <>
      <div style={{ position: "absolute", left: 80, top: 56, fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color: c.faint, ...rise(inn(0, 14)) }}>
        WHY IT GOES WRONG <span style={{ color: c.line2 }}>/</span> <span style={{ color: c.decide }}>A FEATURE IS A PILE OF QUESTIONS</span>
      </div>

      {/* the tree */}
      <div style={{ position: "absolute", inset: 0, transform: `translate(${dx}px, ${-30 * shrink}px) scale(${scale})`, transformOrigin: `${CX}px ${CY}px` }}>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {LEAVES.map((l, i) => {
            const p = pos(i);
            const t = inn(leafAt(l, i), 16);
            const mx = (CX + p.x) / 2;
            const my = (CY + p.y) / 2 - 40;
            const d = `M ${CX} ${CY} Q ${mx} ${my} ${p.x} ${p.y}`;
            const lit = l.code !== undefined ? codeLit(l.code) * codeOut : 0;
            return (
              <path
                key={i}
                d={d}
                fill="none"
                stroke={lit > 0.5 ? c.prove : allGold > 0.5 ? c.decide : c.line2}
                strokeWidth={2.5 + lit * 2}
                pathLength={1}
                strokeDasharray={1}
                strokeDashoffset={1 - t}
                opacity={0.9}
              />
            );
          })}
        </svg>

        {LEAVES.map((l, i) => {
          const p = pos(i);
          const t = inn(leafAt(l, i) + 6, 14);
          const lit = l.code !== undefined ? codeLit(l.code) * codeOut : 0;
          const col = lit > 0.5 ? c.prove : l.spoken ? c.decide : c.text;
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: p.x,
                top: p.y,
                transform: `translate(-50%, -50%) scale(${0.85 + 0.15 * t + lit * 0.08})`,
                opacity: t,
                padding: "12px 20px",
                borderRadius: 14,
                whiteSpace: "nowrap",
                fontSize: 27,
                fontWeight: 600,
                color: col,
                background: c.panel,
                backgroundImage: lit > 0.5 ? `linear-gradient(${c.prove}22, ${c.prove}22)` : allGold > 0.5 ? `linear-gradient(${c.decide}1a, ${c.decide}1a)` : undefined,
                border: `1.5px solid ${lit > 0.5 ? c.prove : allGold > 0.5 ? `${c.decide}99` : c.line2}`,
                boxShadow: "0 12px 30px rgba(0,0,0,.35)",
              }}
            >
              {l.q}
            </div>
          );
        })}

        {/* the one sentence */}
        <div
          style={{
            position: "absolute",
            left: CX,
            top: CY,
            transform: "translate(-50%, -50%)",
            width: 620,
            padding: "26px 34px",
            borderRadius: 20,
            background: c.panel2,
            border: `2px solid ${c.decide}`,
            boxShadow: `0 0 0 ${10 * (1 - inn(tTree, 20))}px ${c.decide}22, 0 30px 80px rgba(0,0,0,.5)`,
            textAlign: "center",
            ...rise(inn(2, 18)),
          }}
        >
          <div style={{ fontFamily: fonts.mono, fontSize: 18, letterSpacing: 2, color: c.faint }}>THE WHOLE SPEC · AGENTBOARD README</div>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 44, lineHeight: 1.15, marginTop: 10 }}>“Register agents and see their live status.”</div>
        </div>
      </div>

      {/* 1 sentence → 12 decisions */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: 900,
          textAlign: "center",
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 40,
          opacity: inn(tCount, 16) * (1 - inn(tCode, 12)),
        }}
      >
        1 sentence <span style={{ color: c.faint }}>→</span> <span style={{ color: c.decide }}>a dozen decisions</span>
      </div>

      {/* code is decisions written down */}
      <div
        style={{
          position: "absolute",
          left: 940,
          top: 220,
          width: 920,
          borderRadius: 16,
          background: c.panel,
          border: `1px solid ${c.line}`,
          borderTop: `3px solid ${c.prove}`,
          boxShadow: "0 30px 80px rgba(0,0,0,.45)",
          ...rise(inn(tCode + 8, 18) * codeOut, 30),
        }}
      >
        <div style={{ padding: "14px 24px", fontFamily: fonts.mono, fontSize: 20, color: c.dim, borderBottom: `1px solid ${c.line}`, display: "flex", justifyContent: "space-between" }}>
          <span>src/state.ts · AgentBoard</span>
          <span style={{ color: c.prove }}>code = decisions, written down</span>
        </div>
        <div style={{ padding: "18px 24px 22px", fontFamily: fonts.mono, fontSize: 24, lineHeight: 1.75 }}>
          {CODE.map((l, i) => {
            const k = l.tag ? CODE.filter((y) => y.tag).indexOf(l) : -1;
            const lit = k >= 0 ? codeLit(k) : 0;
            return (
              <div key={i} style={{ minHeight: 24 * 1.75, whiteSpace: "pre", color: lit > 0 ? c.text : c.dim, background: `rgba(90,176,255,${0.12 * lit})`, margin: "0 -24px", padding: "0 24px" }}>
                {l.text}
                {l.tag ? (
                  <div style={{ fontFamily: fonts.body, fontWeight: 600, fontSize: 22, color: c.prove, marginTop: -8, marginBottom: 6, opacity: lit }}>↑ answers “{l.tag}”</div>
                ) : null}
              </div>
            );
          })}
        </div>
      </div>

      {/* design and architecture */}
      <div style={{ position: "absolute", left: 1180, top: 230, display: "flex", flexDirection: "column", gap: 24 }}>
        <WordCard at={word("design", 27)} until={tYou} term="Design" def="Choosing, on purpose, what the software does." color={c.decide} />
        <WordCard at={word("architecture", 27)} until={tYou} term="Architecture" def="How the parts fit together and talk to each other." color={c.record} />
      </div>

      <div style={{ position: "absolute", left: 1040, top: 380, width: 800 }}>
        <Takeaway at={tYou + 10} style={{ fontSize: 66 }}>
          Ask the questions <span style={{ color: c.decide }}>before the code answers them.</span>
        </Takeaway>
      </div>
    </>
  );
};
