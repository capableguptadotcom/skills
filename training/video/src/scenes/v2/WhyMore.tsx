import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../../kit/Scene";
import { c, fonts } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { Takeaway } from "../../kit/v2";

const Tag: React.FC<{ right: string }> = ({ right }) => {
  const inn = useIn();
  return (
    <div style={{ position: "absolute", left: 80, top: 56, fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color: c.faint, ...rise(inn(0, 14)) }}>
      WHY IT GOES WRONG <span style={{ color: c.line2 }}>/</span> <span style={{ color: c.decide }}>{right}</span>
    </div>
  );
};

/* ───────────────────────── P1: the iceberg ───────────────────────── */

// Real lines from AgentBoard's src/state.ts.
const TIP_CODE = [
  "export const STALE_AFTER_MS = 30_000;",
  "export const OFFLINE_AFTER_MS = 120_000;",
  "",
  "export function stateAt(lastSeen, now) {",
  "  const silent = now - lastSeen;",
  '  if (silent >= OFFLINE_AFTER_MS) return "offline";',
  '  if (silent >= STALE_AFTER_MS) return "stale";',
  '  return "live";',
  "}",
];

const WATER = 420;

const LAYERS_P1 = [
  { cue: "d1", t: "What to build, and what to leave out", col: c.decide },
  { cue: "d2", t: "What each word means", col: c.record },
  { cue: "d3", t: "How you'd know it works", col: c.prove },
  { cue: "d4", t: "Where it's all written down", col: c.build },
];

const HABITS = [
  { t: "Decide", col: c.decide },
  { t: "Write it down", col: c.record },
  { t: "Build thin", col: c.build },
  { t: "Prove it", col: c.prove },
  { t: "Investigate", col: c.fix },
];

export const V2Hook: React.FC = () => (
  <Scene id="v2-p1">
    <HookBody />
  </Scene>
);

const HookBody: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const inn = useIn();

  const tIce = cue("ice");
  const tBelow = cue("below");
  const tAgent = cue("agent");
  const tThis = cue("this");

  const all = TIP_CODE.join("\n");
  const typed = Math.max(0, Math.floor((frame - 14) * 4.5));
  const shown = all.slice(0, typed);
  const water = inn(tIce, 22);
  const mass = inn(tBelow - 6, 24);
  const stamp = inn(tAgent, 14) * (1 - inn(tThis, 14));
  const codeOut = 1 - inn(tThis, 14);
  const habits = inn(tThis + 4, 18);

  return (
    <>
      <Tag right="CODE IS THE TIP" />

      {/* water */}
      <div
        style={{
          position: "absolute",
          left: 0,
          right: 0,
          top: WATER,
          bottom: 0,
          background: `linear-gradient(180deg, rgba(40,110,170,.30) 0%, rgba(10,30,55,.55) 60%, rgba(10,14,19,0) 100%)`,
          opacity: water,
          borderTop: `3px solid rgba(110,180,240,${0.7 * water})`,
        }}
      />
      <div style={{ position: "absolute", right: 90, top: WATER - 40, fontFamily: fonts.mono, fontSize: 20, letterSpacing: 2, color: "#8EC5F0", opacity: water }}>
        WHAT YOU SEE ↑ · WHAT YOU DON'T ↓
      </div>

      {/* iceberg */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0, opacity: mass }}>
        <defs>
          <linearGradient id="berg" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="#9FD0F5" stopOpacity="0.28" />
            <stop offset="1" stopColor="#9FD0F5" stopOpacity="0.06" />
          </linearGradient>
        </defs>
        <polygon
          points={`560,${WATER} 1360,${WATER} 1560,520 1640,700 1500,890 1120,950 780,945 400,880 280,690 380,510`}
          fill="url(#berg)"
          stroke="#9FD0F5"
          strokeOpacity={0.35}
          strokeWidth={2}
        />
      </svg>

      {/* the hidden layers */}
      {LAYERS_P1.map((l, i) => {
        const p = inn(cue(l.cue), 14);
        return (
          <div
            key={l.t}
            style={{
              position: "absolute",
              left: 500,
              top: 462 + i * 116,
              width: 920,
              height: 96,
              display: "flex",
              alignItems: "center",
              gap: 22,
              padding: "0 30px",
              borderRadius: 14,
              background: "rgba(10,14,19,.72)",
              border: stamp > 0.5 ? `2.5px dashed ${c.fix}` : `1.5px solid ${l.col}66`,
              borderLeft: `8px solid ${stamp > 0.5 ? c.fix : l.col}`,
              ...rise(p, 18),
            }}
          >
            <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, color: c.text }}>{l.t}</span>
          </div>
        );
      })}

      {/* stamp */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 690,
          transform: `translate(-50%, -50%) rotate(-6deg) scale(${1.25 - 0.25 * stamp})`,
          opacity: stamp,
          padding: "18px 34px",
          border: `4px dashed ${c.fix}`,
          borderRadius: 14,
          background: c.bg,
          fontFamily: fonts.display,
          fontWeight: 700,
          fontSize: 48,
          color: c.fix,
          whiteSpace: "nowrap",
          letterSpacing: 1,
        }}
      >
        LEFT OPEN? THE AGENT DECIDES, QUIETLY
      </div>

      {/* the tip: working code */}
      <div
        style={{
          position: "absolute",
          left: 960,
          top: 96,
          transform: "translateX(-50%)",
          width: 780,
          borderRadius: 14,
          background: c.panel,
          border: `1px solid ${c.line2}`,
          borderTop: `3px solid ${c.build}`,
          boxShadow: "0 24px 60px rgba(0,0,0,.45)",
          opacity: inn(4, 14) * codeOut,
        }}
      >
        <div style={{ padding: "8px 20px", fontFamily: fonts.mono, fontSize: 18, color: c.dim, borderBottom: `1px solid ${c.line}`, display: "flex", justifyContent: "space-between" }}>
          <span>src/state.ts · AgentBoard</span>
          <span style={{ color: c.build }}>working code, in a minute</span>
        </div>
        <div style={{ padding: "10px 20px 12px", fontFamily: fonts.mono, fontSize: 21, lineHeight: 1.32, whiteSpace: "pre", color: c.text, minHeight: 9 * 21 * 1.32 }}>
          {shown}
          <span style={{ opacity: frame % 30 < 15 && typed < all.length ? 1 : 0, color: c.dim }}>▍</span>
        </div>
      </div>

      {/* the answer: five habits */}
      <div style={{ position: "absolute", left: 0, right: 0, top: 150, textAlign: "center", ...rise(habits, 24) }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 22, letterSpacing: 3, color: c.faint }}>THIS VIDEO · FIVE HABITS FOR MAKING THEM YOURSELF</div>
        <div style={{ display: "flex", justifyContent: "center", gap: 20, marginTop: 30 }}>
          {HABITS.map((h, i) => (
            <span
              key={h.t}
              style={{
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 38,
                padding: "14px 28px",
                borderRadius: 14,
                color: h.col,
                background: `${h.col}1f`,
                border: `2px solid ${h.col}77`,
                ...rise(inn(tThis + 8 + i * 5, 14), 16),
              }}
            >
              {h.t}
            </span>
          ))}
        </div>
      </div>
    </>
  );
};

/* ───────────────────────── P3: the cost staircase ───────────────────────── */

const STEPS = [
  { cue: "chat", name: "Chat", cost: "a sentence", h: 110, a: 0.1 },
  { cue: "plan", name: "Plan", cost: "a paragraph", h: 200, a: 0.18 },
  { cue: "code", name: "Code", cost: "a rewrite + new tests", h: 330, a: 0.3 },
  { cue: "prod", name: "Customer", cost: "an outage, and trust", h: 500, a: 0.48 },
];
const BASE = 900;
const STEP_X = (i: number) => 120 + i * 430;
const STEP_W = 400;

export const V2Cost: React.FC = () => (
  <Scene id="v2-p3">
    <CostBody />
  </Scene>
);

const CostBody: React.FC = () => {
  const cue = useCue();
  const word = useWord();
  const inn = useIn();

  const tReal = cue("real");
  const tAsk = cue("ask");
  const tFix = cue("fix");
  const tLesson = cue("lesson");

  const cardP = inn(tReal, 18) * (1 - inn(tFix, 14));
  const agreedP = inn(word("counter", 18), 14);
  const askP = inn(tAsk, 14);
  const badP = inn(word("every", 27), 14);
  const fixP = inn(tFix + 4, 18);
  const stampP = inn(word("sentence", 32.5), 12);
  const arrow = inn(cue("prod") + 10, 30);

  return (
    <>
      <Tag right="THE LATER YOU FIND IT, THE MORE IT COSTS" />

      {/* rising arrow along the tops */}
      <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
        <path
          d={`M ${STEP_X(0) + STEP_W / 2} ${BASE - STEPS[0].h - 30} L ${STEP_X(3) + STEP_W / 2} ${BASE - STEPS[3].h - 30}`}
          stroke={c.fix}
          strokeWidth={4}
          strokeDasharray="10 10"
          fill="none"
          pathLength={1}
          strokeDashoffset={0}
          opacity={0.55 * arrow * (1 - cardP) * (1 - fixP)}
        />
      </svg>

      {STEPS.map((s, i) => {
        const p = inn(cue(s.cue), 18);
        return (
          <div
            key={s.name}
            style={{
              position: "absolute",
              left: STEP_X(i),
              top: BASE - s.h * p,
              width: STEP_W,
              height: s.h * p,
              borderRadius: "16px 16px 4px 4px",
              background: `linear-gradient(180deg, rgba(255,107,90,${s.a}) 0%, rgba(255,107,90,${s.a * 0.4}) 100%), ${c.panel}`,
              border: `1.5px solid rgba(255,107,90,${0.25 + s.a})`,
              overflow: "hidden",
              opacity: p,
            }}
          >
            <div style={{ padding: "16px 22px" }}>
              <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, color: c.text }}>{s.name}</div>
              <div style={{ fontSize: 27, color: i === 0 ? c.build : c.dim, marginTop: 2 }}>{s.cost}</div>
            </div>
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 120, top: BASE + 14, width: 1690, display: "flex", justifyContent: "space-between", fontFamily: fonts.mono, fontSize: 20, letterSpacing: 2, color: c.faint, opacity: inn(cue("chat"), 14) }}>
        <span>FOUND EARLY · CHEAP</span>
        <span>FOUND LATE · EXPENSIVE</span>
      </div>

      {/* the real catch */}
      <div
        style={{
          position: "absolute",
          left: 120,
          top: 140,
          width: 820,
          borderRadius: 16,
          background: c.panel,
          border: `1px solid ${c.line}`,
          borderTop: `3px solid ${c.decide}`,
          boxShadow: "0 30px 80px rgba(0,0,0,.5)",
          ...rise(cardP, 24),
        }}
      >
        <div style={{ padding: "12px 22px", fontFamily: fonts.mono, fontSize: 19, color: c.dim, borderBottom: `1px solid ${c.line}` }}>docs/decisions.md · AgentBoard</div>
        <div style={{ padding: "16px 24px 20px", fontSize: 25, lineHeight: 1.38 }}>
          <div style={{ display: "flex", gap: 14, alignItems: "baseline", opacity: agreedP }}>
            <span style={{ fontFamily: fonts.mono, fontSize: 18, fontWeight: 700, color: c.build, padding: "2px 10px", borderRadius: 6, background: `${c.build}1f`, flex: "none" }}>AGREED</span>
            <span>
              <b>Ordering:</b> a sequence counter per agent; the server ignores any report older than one it already has.
            </span>
          </div>
          <div style={{ marginTop: 16, fontWeight: 700, color: c.decide, opacity: askP }}>What happens to the sequence counter when an agent restarts?</div>
          <div style={{ marginTop: 8, color: c.text, opacity: askP }}>
            A restarted agent may start again at 0.{" "}
            <span style={{ color: badP > 0.5 ? c.fix : c.text, background: `rgba(255,107,90,${0.12 * badP})` }}>
              With the counter rule as agreed, every report it sends after that is ignored and the agent looks stale forever.
            </span>
          </div>
        </div>
      </div>

      {/* the fix lands on the cheapest step */}
      <div style={{ position: "absolute", left: STEP_X(0), top: BASE - STEPS[0].h - 250, width: 820, ...rise(fixP, -30) }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 19, letterSpacing: 2, color: c.faint, marginBottom: 10 }}>THE OWNER'S ANSWER, IN THE CHAT</div>
        <div
          style={{
            padding: "18px 24px",
            borderRadius: 14,
            background: "#06090D",
            border: `1.5px solid ${c.build}88`,
            fontFamily: fonts.mono,
            fontSize: 25,
            lineHeight: 1.4,
            color: c.text,
          }}
        >
          <span style={{ color: c.build }}>❯ </span>Restart: yes, a run ID generated at startup that resets the counter.
        </div>
        <div
          style={{
            display: "inline-block",
            marginTop: 14,
            padding: "6px 18px",
            border: `3px solid ${c.build}`,
            borderRadius: 10,
            fontFamily: fonts.display,
            fontWeight: 700,
            fontSize: 30,
            color: c.build,
            transform: `rotate(-3deg) scale(${1.3 - 0.3 * stampP})`,
            transformOrigin: "left center",
            opacity: stampP,
          }}
        >
          FIXED IN ONE SENTENCE
        </div>
      </div>

      <div style={{ position: "absolute", left: 120, top: 170, width: 1000 }}>
        <Takeaway at={tLesson + 4} color={c.decide} style={{ fontSize: 64 }}>
          Decide early. <span style={{ color: c.decide }}>It's cheapest there.</span>
        </Takeaway>
      </div>
    </>
  );
};

/* ───────────────────────── P4: two facts about agents ───────────────────────── */

// Real owner answers from the AgentBoard grilling (prompts 01c and 01e).
const BUBBLES = [
  "A for v1: liveness, plus whatever status string the agent reports about itself.",
  "Alerts are out of v1, the dashboard comes first.",
  "Restart: yes, a run ID generated at startup that resets the counter.",
];
const FILES = ["docs/decisions.md", "docs/plans/slice-map.md", "docs/wiki/glossary.md", "docs/wiki/invariants.md"];

export const V2Facts: React.FC = () => (
  <Scene id="v2-p4">
    <FactsBody />
  </Scene>
);

const Panel: React.FC<{ x: number; n: string; title: string; col: string; p: number; children: React.ReactNode }> = ({ x, n, title, col, p, children }) => (
  <div
    style={{
      position: "absolute",
      left: x,
      top: 140,
      width: 860,
      height: 610,
      borderRadius: 20,
      background: c.panel,
      border: `1px solid ${c.line}`,
      borderTop: `3px solid ${col}`,
      boxShadow: "0 30px 80px rgba(0,0,0,.4)",
      overflow: "hidden",
      ...rise(p, 24),
    }}
  >
    <div style={{ padding: "20px 30px 0", display: "flex", alignItems: "baseline", gap: 18 }}>
      <span style={{ fontFamily: fonts.mono, fontSize: 22, color: col }}>{n}</span>
      <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 48 }}>{title}</span>
    </div>
    {children}
  </div>
);

const FactsBody: React.FC = () => {
  const cue = useCue();
  const word = useWord();
  const inn = useIn();

  const tFill = cue("fill");
  const tForget = cue("forget");

  // left: the agent drives across a road with a gap, and paves the gap with a guess
  const drive = inn(word("something", 5), 80);
  const ROAD_L = 50;
  const ROAD_R = 810;
  const GAP_L = 330;
  const GAP_R = 530;
  const carX = ROAD_L + 20 + (ROAD_R - ROAD_L - 80) * drive;
  const paved = Math.max(0, Math.min(1, (carX - GAP_L) / (GAP_R - GAP_L)));

  const lines = [
    { t: "picks something reasonable", w: "picks", after: 6 },
    { t: "keeps going", w: "keeps", after: 7 },
    { t: "may not tell you", w: "tell", after: 8.5 },
  ];

  // right: chat bubbles fade, files stay
  const gone = inn(tForget + 90, 24); // ~3 s after "forgets"
  const newSession = inn(word("new", 11.8), 14);
  const reads = inn(word("files", 13), 14);

  const hDecide = inn(word("made", 17), 16);
  const hWrite = inn(word("written", 18.3), 16);
  const both = inn(word("both", 21.5), 12);

  return (
    <>
      <Tag right="TWO FACTS ABOUT AGENTS" />

      <Panel x={80} n="1" title="It fills gaps" col={c.fix} p={inn(tFill, 18)}>
        <div style={{ position: "relative", height: 300, marginTop: 20 }}>
          {/* road */}
          <div style={{ position: "absolute", left: ROAD_L, top: 120, width: GAP_L - ROAD_L, height: 80, background: "#26323F", borderRadius: "10px 0 0 10px" }} />
          <div style={{ position: "absolute", left: GAP_R, top: 120, width: ROAD_R - GAP_R, height: 80, background: "#26323F", borderRadius: "0 10px 10px 0" }} />
          {[0, 1, 2, 3, 4, 5, 6, 7].map((k) => {
            const x = ROAD_L + 20 + k * 100;
            if (x > GAP_L - 50 && x < GAP_R) return null;
            return <div key={k} style={{ position: "absolute", left: x, top: 157, width: 50, height: 6, background: "#5B6B7C", borderRadius: 3 }} />;
          })}
          {/* the gap */}
          <div style={{ position: "absolute", left: GAP_L, top: 120, width: GAP_R - GAP_L, height: 80, border: `2px dashed ${c.faint}`, borderRadius: 6, opacity: 1 - paved }} />
          <div style={{ position: "absolute", left: GAP_L, top: 216, width: GAP_R - GAP_L, textAlign: "center", fontFamily: fonts.mono, fontSize: 22, color: c.faint, opacity: 1 - paved }}>not decided</div>
          {/* the guess */}
          <div
            style={{
              position: "absolute",
              left: GAP_L,
              top: 120,
              width: (GAP_R - GAP_L) * paved,
              height: 80,
              background: `repeating-linear-gradient(135deg, ${c.fix}44 0 14px, ${c.fix}22 14px 28px)`,
              border: paved > 0 ? `2.5px dashed ${c.fix}` : "none",
            }}
          />
          <div style={{ position: "absolute", left: GAP_L, top: 216, width: GAP_R - GAP_L, textAlign: "center", fontFamily: fonts.display, fontWeight: 700, fontSize: 30, color: c.fix, opacity: paved > 0.95 ? 1 : 0 }}>
            a guess
          </div>
          {/* the agent */}
          <div
            style={{
              position: "absolute",
              left: carX,
              top: 60,
              transform: "translateX(-50%)",
              padding: "6px 14px",
              borderRadius: 10,
              background: c.prove,
              color: c.bg,
              fontFamily: fonts.mono,
              fontWeight: 700,
              fontSize: 22,
              whiteSpace: "nowrap",
              opacity: inn(tFill + 10, 12),
            }}
          >
            agent →
          </div>
        </div>
        <div style={{ padding: "0 34px", display: "flex", gap: 14, flexWrap: "wrap" }}>
          {lines.map((l) => (
            <span key={l.t} style={{ fontSize: 28, fontWeight: 600, padding: "6px 16px", borderRadius: 10, background: c.panel2, border: `1px solid ${c.line2}`, ...rise(inn(word(l.w, l.after), 12), 10) }}>
              {l.t}
            </span>
          ))}
        </div>
        <div style={{ padding: "22px 34px 0", fontSize: 24, lineHeight: 1.4, color: c.dim, opacity: inn(word("tell", 8.5) + 12, 14) }}>
          <span style={{ fontFamily: fonts.mono, fontSize: 18, letterSpacing: 2, color: c.faint }}>IN OUR RUNS · </span>
          With no skill loaded, it decided on its own that an agent that never reported shows as <span style={{ color: c.fix }}>“offline”</span>.
        </div>
      </Panel>

      <Panel x={980} n="2" title="It forgets" col={c.record} p={inn(tForget, 18)}>
        <div style={{ display: "flex", gap: 26, padding: "26px 30px 0" }}>
          {/* yesterday's chat */}
          <div style={{ width: 420 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 19, letterSpacing: 2, color: c.faint, marginBottom: 12 }}>YESTERDAY'S CHAT</div>
            {BUBBLES.map((b, i) => (
              <div
                key={i}
                style={{
                  marginBottom: 14,
                  padding: "12px 18px",
                  borderRadius: "16px 16px 16px 4px",
                  background: c.panel2,
                  border: `1px solid ${c.line2}`,
                  fontSize: 24,
                  lineHeight: 1.35,
                  opacity: inn(tForget + 6 + i * 6, 12) * (1 - 0.75 * gone),
                  textDecoration: gone > 0.5 ? "line-through" : "none",
                  textDecorationColor: c.fix,
                }}
              >
                {b}
              </div>
            ))}
            <div style={{ fontFamily: fonts.mono, fontSize: 20, letterSpacing: 2, color: c.fix, opacity: gone, marginTop: -2 }}>↑ GONE NEXT SESSION</div>
          </div>
          {/* the shelf */}
          <div style={{ flex: 1 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 19, letterSpacing: 2, color: c.faint, marginBottom: 12 }}>IN THE REPOSITORY</div>
            {FILES.map((f, i) => (
              <div
                key={f}
                style={{
                  marginBottom: 12,
                  padding: "10px 14px",
                  borderRadius: 10,
                  background: `rgba(184,146,255,${0.08 + 0.1 * reads})`,
                  border: `1.5px solid ${c.record}${reads > 0.5 ? "aa" : "44"}`,
                  fontFamily: fonts.mono,
                  fontSize: 21,
                  color: c.text,
                  opacity: inn(tForget + 10 + i * 4, 12),
                }}
              >
                {f}
              </div>
            ))}
          </div>
        </div>
        <div
          style={{
            position: "absolute",
            left: 30,
            right: 30,
            bottom: 26,
            padding: "12px 20px",
            borderRadius: 12,
            background: `${c.record}1a`,
            border: `1.5px solid ${c.record}66`,
            fontSize: 27,
            fontWeight: 600,
            ...rise(newSession, 12),
          }}
        >
          <span style={{ color: c.record }}>New session:</span> starts from the files, <span style={{ opacity: reads }}>not from the chat.</span>
        </div>
      </Panel>

      {/* what each fact asks of you */}
      {[
        { x: 80, p: hDecide, col: c.decide, h: "Habit 1 · Decide", t: "before it builds" },
        { x: 980, p: hWrite, col: c.record, h: "Habit 2 · Write it down", t: "for the next session" },
      ].map((b) => (
        <div
          key={b.h}
          style={{
            position: "absolute",
            left: b.x,
            top: 790,
            width: 860,
            display: "flex",
            alignItems: "baseline",
            gap: 18,
            padding: "18px 30px",
            borderRadius: 16,
            background: `${b.col}${both > 0.5 ? "2e" : "1a"}`,
            border: `2px solid ${b.col}${both > 0.5 ? "cc" : "66"}`,
            boxShadow: both > 0.5 ? `0 0 40px ${b.col}44` : "none",
            ...rise(b.p, 20),
          }}
        >
          <span style={{ fontFamily: fonts.mono, fontSize: 22, color: b.col }}>↓</span>
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 40, color: b.col, whiteSpace: "nowrap" }}>{b.h}</span>
          <span style={{ fontSize: 30, color: c.text, whiteSpace: "nowrap" }}>{b.t}</span>
        </div>
      ))}
    </>
  );
};
