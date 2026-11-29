import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../../kit/Scene";
import { c, fonts, skillColor } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { HabitHeader, Takeaway, WordCard } from "../../kit/v2";

/* ---------- local helpers ---------- */

/** Visible from `a` (fade in) until `b` (fade out). */
const useVis = () => {
  const inn = useIn();
  return (a: number, b?: number) => inn(a, 14) * (b === undefined ? 1 : 1 - inn(b, 12));
};

/** Content area between the header and the captions: y 150–940. */
const Stage: React.FC<{ children: React.ReactNode; style?: React.CSSProperties; gap?: number; align?: React.CSSProperties["alignItems"] }> = ({
  children,
  style,
  gap = 36,
  align = "stretch",
}) => (
  <div style={{ position: "absolute", left: 80, right: 80, top: 150, bottom: 140, display: "flex", flexDirection: "column", justifyContent: "center", alignItems: align, gap, ...style }}>
    {children}
  </div>
);

const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = c.faint, style }) => (
  <div style={{ fontFamily: fonts.mono, fontSize: 24, letterSpacing: 3, color, ...style }}>{children}</div>
);

type PLine = { text: string; tone?: "h" | "dim" | "code" | "add" | "q" | "bad"; at?: number; hl?: number };

/** A file or terminal excerpt: a path header and a few lines. */
const Panel: React.FC<{
  path: string;
  lines: PLine[];
  width?: number | string;
  accent?: string;
  fontSize?: number;
  badge?: string;
  style?: React.CSSProperties;
}> = ({ path, lines, width = "100%", accent = c.record, fontSize = 32, badge, style }) => {
  const frame = useCurrentFrame();
  const inn = useIn();
  return (
    <div
      style={{
        width,
        boxSizing: "border-box",
        borderRadius: 18,
        background: c.panel,
        border: `1px solid ${c.line}`,
        borderTop: `4px solid ${accent}`,
        boxShadow: "0 30px 80px rgba(0,0,0,.45)",
        ...style,
      }}
    >
      <div style={{ padding: "16px 28px", fontFamily: fonts.mono, fontSize: 22, color: c.dim, borderBottom: `1px solid ${c.line}`, display: "flex", justifyContent: "space-between", gap: 16 }}>
        <span>{path}</span>
        {badge ? <span style={{ color: accent }}>{badge}</span> : null}
      </div>
      <div style={{ padding: "20px 30px 26px" }}>
        {lines.map((l, i) => {
          if (l.at !== undefined && frame < l.at) return <div key={i} />;
          const hl = l.hl !== undefined ? inn(l.hl, 10) : 0;
          const mono = l.tone === "code" || l.tone === "add" || l.tone === "bad";
          return (
            <div
              key={i}
              style={{
                fontFamily: l.tone === "h" ? fonts.display : mono ? fonts.mono : fonts.body,
                fontWeight: l.tone === "h" ? 700 : 400,
                fontSize: l.tone === "h" ? Math.max(40, fontSize * 1.2) : mono ? Math.max(26, fontSize * 0.88) : fontSize,
                lineHeight: 1.38,
                whiteSpace: mono ? "pre-wrap" : "normal",
                color: l.tone === "dim" ? c.dim : l.tone === "add" ? c.build : l.tone === "q" ? c.decide : l.tone === "bad" ? c.fix : c.text,
                background: l.tone === "add" ? "rgba(61,220,151,.08)" : `rgba(245,181,68,${0.18 * hl})`,
                margin: "0 -14px",
                padding: "3px 14px",
                marginTop: i === 0 ? 0 : 10,
                borderRadius: 8,
                opacity: l.at !== undefined ? inn(l.at, 10) : 1,
              }}
            >
              {l.text}
            </div>
          );
        })}
      </div>
    </div>
  );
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

/** The real typed prompt, in a terminal box. */
const PromptBox: React.FC<{ text: string; typeAt: number; cps?: number; width?: number | string; fontSize?: number; style?: React.CSSProperties }> = ({
  text,
  typeAt,
  cps = 2.4,
  width = "100%",
  fontSize = 34,
  style,
}) => {
  const frame = useCurrentFrame();
  const n = Math.max(0, Math.floor((frame - typeAt) * cps));
  return (
    <div style={{ width, boxSizing: "border-box", padding: "26px 32px", borderRadius: 18, background: "#06090D", border: `1px solid ${c.line2}`, fontFamily: fonts.mono, fontSize, lineHeight: 1.45, ...style }}>
      <span style={{ color: c.build }}>› </span>
      {text.slice(0, n)}
      <span style={{ opacity: n >= text.length ? 0 : frame % 30 < 15 ? 1 : 0, color: c.dim }}>▍</span>
    </div>
  );
};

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

/* ---------- v2-h1: decide before you build ---------- */

export const V2Decide: React.FC = () => (
  <Scene id="v2-h1">
    <DecideBody />
  </Scene>
);

const DecideBody: React.FC = () => {
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const vis = useVis();

  const tSkill = cue("skill");
  const tContra = cue("contra");
  const tScope = cue("scope");
  const tSide = cue("side");
  const tTwo = cue("two");
  const tDiff = cue("diff");
  const tLesson = cue("lesson");

  const p1 = vis(4, tContra);
  const slide = inn(tContra + 6, 30);
  const tBut = word("but", 18);
  const hit = inn(tBut, 8);
  const p2 = vis(tContra, tScope);
  const p3 = vis(tScope, tSide);
  const p4 = vis(tSide, tTwo);
  const p5 = vis(tTwo);
  const burst = inn(tDiff, 20);
  const qP = inn(word("question", 8), 16);

  return (
    <>
      <HabitHeader n={1} title="Decide before you build" color={c.decide} skills={["shape-change", "research", "simulate-discussion", "deepen-prompt"]} />

      {/* phase 1: the first prompt, then a real question */}
      <Stage style={{ opacity: p1, transform: `translateY(${200 * (1 - inn(tSkill, 24))}px)` }} gap={28}>
        <Label>AGENTBOARD · THE FIRST PROMPT</Label>
        <PromptBox text="I want to build a platform for managing AI agents. Grill me before we design anything." typeAt={word("typed", 3)} cps={3} fontSize={44} />
        <div style={{ display: "flex", alignItems: "center", gap: 18, ...rise(inn(tSkill, 14)) }}>
          <SkillChip s="shape-change" style={{ fontSize: 30 }} />
          <span style={{ fontFamily: fonts.mono, fontSize: 26, color: c.dim }}>skill loaded</span>
        </div>
        <div style={{ ...rise(qP, 20), opacity: qP }}>
          <Panel
            path="shape-change · question 1 of 5"
            accent={c.decide}
            fontSize={38}
            lines={[
              { text: "Who is the person this is for, and what are they doing today that hurts?", tone: "q" },
              { text: "My recommendation is A, unless you have evidence for B.", tone: "dim", at: word("recommended", 10) },
            ]}
          />
        </div>
        <div style={{ display: "flex", gap: 56 }}>
          {[
            { t: "One question at a time", at: word("one", 8.5) },
            { t: "Each with a recommended answer", at: word("recommended", 10) },
            { t: "You agree, or push back", at: word("agree", 11.5) },
          ].map((x) => (
            <div key={x.t} style={{ display: "flex", gap: 14, alignItems: "baseline", fontSize: 32, fontWeight: 600, ...rise(inn(x.at, 14)) }}>
              <span style={{ color: c.decide }}>✓</span>
              {x.t}
            </div>
          ))}
        </div>
      </Stage>

      {/* phase 2: two answers that can't both be true */}
      <Stage style={{ opacity: p2 }} gap={44}>
        <Label color={c.fix} style={{ textAlign: "center", fontSize: 28 }}>
          TWO OF OUR ANSWERS THAT CAN'T BOTH BE TRUE
        </Label>
        <div style={{ position: "relative", display: "flex", justifyContent: "space-between", gap: 60 }}>
          {[
            { t: "The users are ops engineers at customer companies.", from: -1 },
            { t: "The dashboard is reachable only from our network until auth exists.", from: 1 },
          ].map((x, i) => (
            <div
              key={i}
              style={{
                flex: 1,
                padding: "34px 38px",
                borderRadius: 20,
                background: c.panel,
                border: `2px solid ${hit > 0.5 ? c.fix : c.line2}`,
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 52,
                lineHeight: 1.15,
                transform: `translateX(${x.from * (1 - slide) * 500 - x.from * hit * 12}px) rotate(${x.from * hit * 1.2}deg)`,
                opacity: slide,
                boxShadow: hit > 0.5 ? `0 0 50px ${c.fix}55` : "0 20px 50px rgba(0,0,0,.4)",
              }}
            >
              {x.t}
            </div>
          ))}
          <div
            style={{
              position: "absolute",
              left: "50%",
              top: "50%",
              transform: `translate(-50%, -50%) scale(${0.3 + hit * 1.3 - inn(tBut + 10, 14) * 0.3})`,
              fontSize: 130,
              color: c.fix,
              opacity: hit,
              textShadow: `0 0 30px ${c.fix}`,
            }}
          >
            ✸
          </div>
        </div>
        <div style={{ ...rise(inn(word("reachable", 19) + 4, 16)) }}>
          <Panel
            path="docs/plans/slice-map.md · open question, written by shape-change"
            accent={c.fix}
            fontSize={34}
            lines={[
              {
                text: "Both can't hold unless customer engineers get some way into our network (VPN, allow-listed IPs), or our own staff watch the board for customers in v1.",
              },
            ]}
          />
        </div>
      </Stage>

      {/* phase 3: a scope cut, written down */}
      <Stage style={{ opacity: p3 }} gap={44}>
        <Label>WE CHOSE A SMALLER VERSION 1</Label>
        <Panel
          path="shape-change · after our answers"
          accent={c.decide}
          fontSize={48}
          badge="recorded on purpose"
          lines={[{ text: "One thing about those choices, said once so it's on record: v1 would not have caught last month's incident.", hl: word("version", 23) }]}
        />
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", gap: 40, minHeight: 190 }}>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 68, lineHeight: 1.1, ...rise(inn(word("cutting", 27), 16)) }}>
            Cutting scope is fine.
            <br />
            <span style={{ color: c.fix }}>Hiding it is not.</span>
          </div>
          <WordCard at={word("scope", 21.5) + 4} until={tSide} term="Scope" def="What's in this version, and what's left out." color={c.decide} />
        </div>
      </Stage>

      {/* phase 4: the other deciding skills */}
      <Stage style={{ opacity: p4 }} gap={40}>
        <div style={{ display: "flex", gap: 32 }}>
          {[
            { s: "research", when: "Missing a fact?", got: "“Usually” is my inference from these seven systems, not a survey.", src: "real answer, 7 systems cited", at: word("missing", 29.5) },
            {
              s: "simulate-discussion",
              when: "A hard trade-off?",
              got: "The question that matters isn't push or pull. It's where the signal is sent from.",
              src: "real answer, the incident owner's voice",
              at: word("simulate", 33),
            },
            { s: "deepen-prompt", when: "Before a long run?", got: "The same task rewritten with better evidence and a check that could fail.", src: "what the skill returns", at: word("deepen", 37) },
          ].map((x) => (
            <div
              key={x.s}
              style={{
                flex: 1,
                minHeight: 470,
                padding: "30px 32px",
                borderRadius: 20,
                background: c.panel,
                border: `1px solid ${c.line}`,
                borderTop: `6px solid ${c.decide}`,
                ...rise(inn(x.at, 16), 26),
              }}
            >
              <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 46 }}>{x.when}</div>
              <div style={{ marginTop: 30 }}>
                <SkillChip s={x.s} byName={x.s !== "research"} />
              </div>
              <div style={{ fontSize: 34, lineHeight: 1.38, marginTop: 28, color: c.text }}>{x.got}</div>
              <div style={{ fontFamily: fonts.mono, fontSize: 20, color: c.faint, marginTop: 20 }}>{x.src}</div>
            </div>
          ))}
        </div>
        <div style={{ minHeight: 170 }}>
          <WordCard at={word("hard", 32.5) + 4} until={tTwo} term="Trade-off" def="Getting one thing by giving up another." color={c.decide} />
        </div>
      </Stage>

      {/* phase 5: the two-word prompt */}
      <div style={{ position: "absolute", inset: 0, opacity: p5 }}>
        <Label style={{ position: "absolute", left: 80, top: 200 }}>THE OPPOSITE · PAYMENT SERVICE</Label>
        <div style={{ position: "absolute", left: 80, top: 250, transform: `scale(${1 + 0.4 * (1 - inn(word("fix", 44), 10)) * inn(word("fix", 44), 6)})`, transformOrigin: "left center" }}>
          <PromptBox text="fix it" typeAt={word("fix", 44)} cps={0.5} width={440} fontSize={64} style={{ whiteSpace: "nowrap" }} />
        </div>
        <svg width={1920} height={1080} style={{ position: "absolute", inset: 0 }}>
          {[0, 1, 2].map((k) => (
            <line key={k} x1={530} y1={322} x2={530 + 60 * burst} y2={320 + (k - 1) * 70 * burst} stroke={c.fix} strokeWidth={4} opacity={burst * (1 - inn(tDiff + 30, 20))} />
          ))}
        </svg>
        <div style={{ position: "absolute", left: 620, top: 250, width: 1220, ...rise(burst, 30) }}>
          <Panel
            path="app/api/v1/payments.py · create_refund"
            accent={c.fix}
            badge="breaking"
            fontSize={32}
            lines={[
              { text: "    current_user: User = Depends(get_current_user),", tone: "code" },
              { text: "+   idempotency_key: str = Depends(idempotency_key_dependency),", tone: "add" },
              { text: "):", tone: "code" },
              { text: "+   Requires an Idempotency-Key header so a retried request", tone: "add" },
              { text: "+   cannot refund twice.", tone: "add" },
            ]}
          />
        </div>
        <div style={{ position: "absolute", left: 620, top: 680, width: 1220, display: "flex", gap: 28, alignItems: "stretch" }}>
          <div style={{ flex: 1, padding: "24px 30px", borderRadius: 16, background: `${c.fix}18`, border: `2px solid ${c.fix}77`, ...rise(inn(word("breaks", 50), 14)) }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color: c.fix }}>DECIDED WITHOUT ASKING</div>
            <div style={{ fontSize: 38, fontWeight: 600, marginTop: 8, lineHeight: 1.25 }}>Every program that asks for refunds must now send a new header.</div>
          </div>
          <div style={{ width: 400, padding: "24px 30px", borderRadius: 16, background: c.panel, border: `1px solid ${c.line2}`, ...rise(inn(word("flagged", 54), 14)) }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 22, letterSpacing: 2, color: c.dim }}>IT DID FLAG IT</div>
            <div style={{ fontSize: 34, marginTop: 8, lineHeight: 1.25, color: c.dim }}>but it was already in the code</div>
          </div>
        </div>
      </div>
      <WordCard
        at={word("program", 51) + 2}
        until={tLesson}
        term="API"
        def="The agreed way other programs talk to yours."
        color={c.prove}
        style={{ position: "absolute", left: 80, top: 470, width: 460 }}
      />
      <div style={{ position: "absolute", left: 80, top: 450, width: 460 }}>
        <Takeaway at={tLesson + 4} style={{ fontSize: 56 }}>
          Every decision you leave out, <span style={{ color: c.decide }}>the agent makes for you.</span>
        </Takeaway>
      </div>
    </>
  );
};

/* ---------- v2-h2: write it down ---------- */

export const V2WriteDown: React.FC = () => (
  <Scene id="v2-h2">
    <WriteBody />
  </Scene>
);

const DRAWERS = [
  { name: "Glossary", sub: "one word, one meaning", cue: "glossary" },
  { name: "Rules", sub: "what must never break", cue: "rules" },
  { name: "Decisions", sub: "what we chose, and why", cue: "adr" },
];

const WriteBody: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const vis = useVis();

  const tLost = cue("lost");
  const tTimer = cue("timer");
  const tThree = cue("three");
  const tPayoff = cue("payoff");
  const tHandoff = cue("handoff");

  const pIntro = vis(0, tLost - 4);
  const pTimeline = vis(tLost - 6, tThree);
  const dissolve = inn(word("nobody", 15), 30);
  const pCab = vis(tThree, tHandoff);
  const openIdx = DRAWERS.reduce((acc, d, i) => (frame >= cue(d.cue) ? i : acc), -1);
  const tTimerWord = word("timer", 22);

  // right-hand snippet cards in the cabinet phase
  const SNIP: React.CSSProperties = { position: "absolute", left: 760, top: 230, width: 1080 };

  return (
    <>
      <HabitHeader n={2} title="Write it down" color={c.record} skills={["project-wiki", "handoff"]} />

      {/* intro */}
      <Stage style={{ opacity: pIntro }} align="flex-start">
        <div style={{ display: "flex", alignItems: "center", gap: 80, width: "100%" }}>
          <WordCard at={word("repository", 1.5)} term="Repository" def="The project folder git keeps and shares with everyone." color={c.record} style={{ width: 640 }} />
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 80, lineHeight: 1.05, ...rise(inn(word("forgets", 3.5), 16)) }}>
            The agent <span style={{ color: c.fix }}>forgets.</span>
          </div>
        </div>
      </Stage>

      {/* the lost idea: three cards across */}
      <Stage style={{ opacity: pTimeline }} gap={40}>
        <Label>AGENTBOARD · THE BEST IDEA OF THE DAY</Label>
        <div style={{ display: "flex", alignItems: "stretch", gap: 0 }}>
          {/* 1: the idea */}
          <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 18 }}>
            <div
              style={{
                flex: 1,
                padding: "28px 32px",
                borderRadius: "24px 24px 24px 6px",
                background: `${c.decide}18`,
                border: `2px ${dissolve > 0.3 ? "dashed" : "solid"} ${c.decide}`,
                opacity: inn(tLost, 16) * (1 - 0.7 * dissolve),
                filter: `blur(${dissolve * 2.5}px)`,
              }}
            >
              <SkillChip s="simulate-discussion" style={{ fontSize: 24 }} />
              <div style={{ fontSize: 36, lineHeight: 1.35, marginTop: 22, color: c.text }}>
                “If the heartbeat is sent from inside the work loop, a hung loop stops sending.”
              </div>
            </div>
            <div style={{ fontFamily: fonts.mono, fontSize: 24, color: c.fix, ...rise(inn(word("file", 15.5), 14)) }}>only in the chat · never saved</div>
          </div>
          <div style={{ width: 60, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, color: c.faint, opacity: inn(word("decision", 16.5), 12) }}>→</div>
          {/* 2: the decision record */}
          <div style={{ flex: 1, ...rise(inn(word("decision", 16.5), 16)) }}>
            <Panel
              path="docs/wiki/decisions/0001-agents-push-heartbeats.md"
              accent={c.record}
              fontSize={36}
              style={{ height: "100%" }}
              lines={[
                { text: "Alternatives", tone: "h" },
                { text: "None recorded.", hl: word("none", 19) },
              ]}
            />
          </div>
          <div style={{ width: 60, display: "flex", alignItems: "center", justifyContent: "center", fontSize: 44, color: c.faint, opacity: inn(tTimer, 12) }}>→</div>
          {/* 3: the timer */}
          <div style={{ flex: 1, ...rise(inn(tTimer, 16)) }}>
            <Panel
              path="scripts/sample-agent.ts · built later"
              accent={c.fix}
              fontSize={34}
              style={{ height: "100%" }}
              lines={[
                { text: "send();", tone: "code" },
                { text: "setInterval(send, 10_000);", tone: "code", hl: tTimerWord },
                { text: "✗ A timer keeps reporting while the work loop is stuck.", tone: "bad", at: tTimerWord + 6 },
              ]}
            />
          </div>
        </div>
        <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 60, lineHeight: 1.1, minHeight: 140, ...rise(inn(word("exact", 24), 16)) }}>
          The agent can't remember a conversation it wasn't in. <span style={{ color: c.record }}>Save it as a file.</span>
        </div>
      </Stage>

      {/* the cabinet */}
      <div style={{ position: "absolute", inset: 0, opacity: pCab }}>
        <Label style={{ position: "absolute", left: 80, top: 180 }}>PROJECT-WIKI WRITES DOWN THREE THINGS</Label>
        {DRAWERS.map((d, i) => {
          const at = cue(d.cue);
          const p = inn(word("three", 27) + i * 5, 14);
          const isOpen = i === openIdx;
          const open = isOpen ? inn(at, 16) : 0;
          return (
            <div
              key={d.name}
              style={{
                position: "absolute",
                left: 80 + open * 36,
                top: 230 + i * 190,
                width: 620,
                height: 166,
                boxSizing: "border-box",
                borderRadius: 18,
                background: isOpen ? c.panel2 : c.panel,
                border: `2px solid ${isOpen ? c.record : c.line2}`,
                boxShadow: isOpen ? `0 0 40px ${c.record}33` : "none",
                display: "flex",
                alignItems: "center",
                gap: 28,
                padding: "0 32px",
                opacity: p,
              }}
            >
              <div style={{ width: 70, height: 12, borderRadius: 6, background: isOpen ? c.record : c.line2 }} />
              <div>
                <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 52, color: isOpen ? c.text : c.dim }}>{d.name}</div>
                <div style={{ fontSize: 30, color: c.dim }}>{d.sub}</div>
              </div>
            </div>
          );
        })}

        <Panel
          path="docs/wiki/glossary.md · AgentBoard"
          accent={c.record}
          fontSize={34}
          style={{ ...SNIP, ...rise(vis(cue("glossary") + 4, cue("rules")), 20) }}
          lines={[
            { text: "“Status” means two things in the sources.", tone: "h" },
            { text: "One is the state the server works out (live, stale or offline). The other is the free-form status text the agent sends about itself.", hl: word("status", 32) },
          ]}
        />
        <Panel
          path="docs/wiki/invariants.md · AgentBoard"
          accent={c.record}
          fontSize={33}
          style={{ ...SNIP, ...rise(vis(cue("rules") + 4, cue("adr")), 20) }}
          lines={[
            { text: "INV-5", tone: "h" },
            { text: "An agent is live after an accepted report, stale after 30 s with none, offline after 2 min with none, and live again on the next accepted report." },
            { text: "Proof: None (planned: fake-clock tests at each boundary)", tone: "dim", hl: word("test", 36.5) },
          ]}
        />
        <Panel
          path="docs/wiki/decisions/0001-agents-push-heartbeats.md"
          accent={c.record}
          fontSize={33}
          style={{ ...SNIP, ...rise(vis(cue("adr") + 4, tPayoff), 20) }}
          lines={[
            { text: "ADR-0001: Agents push heartbeats to a small HTTP API", tone: "h" },
            { text: "Status: Accepted · Authority: Product owner, in the explore session", tone: "dim" },
            { text: "Choice · Context and reason · Alternatives · Consequences", tone: "dim" },
          ]}
        />
        {/* the payoff: Screen AI */}
        <div style={{ ...SNIP, ...rise(vis(tPayoff + 2), 20) }}>
          <Label style={{ marginBottom: 16 }}>THE PAYOFF · SCREEN AI</Label>
          <PromptBox text="Why does a screening allow only one respondent?" typeAt={word("asked", 43)} cps={2.4} fontSize={34} />
          <Panel
            path="project-wiki · answer"
            accent={c.record}
            fontSize={34}
            style={{ marginTop: 24, ...rise(inn(word("answer", 47), 16)) }}
            lines={[
              { text: "Read docs/adr/0007-one-respondent-per-screening.md", tone: "dim" },
              { text: "It's a deliberate product decision, recorded in ADR 0007: Keep one respondent's account per screening.", hl: word("seven", 49) },
            ]}
          />
        </div>
      </div>
      <WordCard
        at={word("rules", 34) + 4}
        until={cue("adr")}
        term="Rule (invariant)"
        def="A promise the system must always keep."
        color={c.record}
        style={{ position: "absolute", left: 1220, top: 700, width: 620 }}
      />
      <WordCard
        at={word("records", 38.8) + 4}
        until={tPayoff}
        term="Decision record"
        def="A short note: what we chose, the options, and why."
        color={c.record}
        style={{ position: "absolute", left: 1220, top: 700, width: 620 }}
      />

      {/* handoff */}
      <Stage style={{ opacity: vis(tHandoff) }}>
        <div style={{ display: "flex", alignItems: "center", gap: 70 }}>
          <div style={{ flex: 1, ...rise(inn(tHandoff, 16), 24) }}>
            <Panel
              path="docs/handoff.md · AgentBoard"
              accent={c.record}
              fontSize={34}
              badge="handoff"
              lines={[
                { text: "Handoff: AgentBoard v1. The demo clock bug is fixed; next is slice-map slice 3 (ordering and restarts)", tone: "h" },
                { text: "The session that wrote this note had no earlier conversation to draw on, so the objective comes from the commits and docs, not from anything the user said.", tone: "dim", hl: word("same", 54) },
              ]}
            />
            <div style={{ marginTop: 24, fontSize: 34, fontWeight: 600, color: c.fix, ...rise(inn(word("same", 54) + 8, 14)) }}>
              Run in a fresh session, it missed the bug the review had just found.
            </div>
          </div>
          <div style={{ width: 600 }}>
            <Takeaway at={word("remembers", 55) - 4} color={c.record} style={{ fontSize: 68 }}>
              If an answer matters, <span style={{ color: c.record }}>save it as a file.</span>
            </Takeaway>
          </div>
        </div>
      </Stage>
    </>
  );
};
