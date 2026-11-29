import React from "react";
import { interpolate, useCurrentFrame } from "remotion";
import { Scene } from "../../kit/Scene";
import { c, fonts } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { HabitHeader, Takeaway, WordCard } from "../../kit/v2";

// Layout: content lives in x 80–1840, y 150–940; captions own the strip below.
const L = 80;
const FULL = 1760;

/** A full-scene layer that fades in at `a` and out at `b`. */
const useLayer = () => {
  const inn = useIn();
  return (a: number, b?: number) => inn(a, 14) * (b === undefined ? 1 : 1 - inn(b, 12));
};

const Card: React.FC<{ children: React.ReactNode; accent?: string; style?: React.CSSProperties }> = ({ children, accent = c.line2, style }) => (
  <div
    style={{
      borderRadius: 18,
      background: c.panel,
      border: `1px solid ${c.line}`,
      borderTop: `4px solid ${accent}`,
      boxShadow: "0 24px 70px rgba(0,0,0,.42)",
      ...style,
    }}
  >
    {children}
  </div>
);

const Label: React.FC<{ children: React.ReactNode; color?: string; style?: React.CSSProperties }> = ({ children, color = c.faint, style }) => (
  <div style={{ fontFamily: fonts.mono, fontSize: 26, letterSpacing: 2, color, textTransform: "uppercase", ...style }}>{children}</div>
);

const Light: React.FC<{ on: number; color: string; label: string; size?: number }> = ({ on, color, label, size = 84 }) => (
  <div style={{ display: "flex", alignItems: "center", gap: 20 }}>
    <div
      style={{
        width: size,
        height: size,
        borderRadius: size / 2,
        background: on > 0.5 ? color : `${color}22`,
        border: `4px solid ${color}`,
        boxShadow: on > 0.5 ? `0 0 ${50 * on}px ${color}` : "none",
      }}
    />
    <span style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 40, color: on > 0.5 ? color : c.faint }}>{label}</span>
  </div>
);

const Arrow: React.FC<{ on: number }> = ({ on }) => (
  <div style={{ fontSize: 64, color: c.faint, opacity: on, translate: `${(1 - on) * -12}px 0px` }}>→</div>
);

// ───────────────────────── Habit 4: prove it works ─────────────────────────

// AgentBoard slice 1 (captures/new-project, step 07-1): all 8 tests passed on the first run,
// so the agent broke the code five ways on purpose; each break made a test fail.
const BREAKS = [
  "Last seen taken from the agent's own clock",
  "The raw token stored, not its hash",
  "No limit on the status length",
  "Registration served on the public port",
  "A different 401 for an unknown token",
];

export const V2Prove: React.FC = () => (
  <Scene id="v2-h4">
    <ProveBody />
  </Scene>
);

const ProveBody: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const layer = useLayer();

  const tBreak = cue("break");
  const tRed = cue("red");
  const tGreen = cue("green");
  const tReview = cue("review");
  const tRace = cue("race");
  const tDone = cue("done");

  // A: the test as a yes/no gate
  const gate = layer(4, tBreak);
  const given = inn(word("given", 5), 12);
  const getThat = inn(word("that", 6.9), 12);
  const couldFail = inn(word("could", 8.5), 12);
  const flicker = frame >= word("fail", 9) ? Math.floor((frame - word("fail", 9)) / 10) % 2 : -1;

  // B: break it on purpose
  const brk = layer(tBreak, tRed);
  const passed = inn(word("passed", 11), 12);
  const sus = inn(word("suspicious", 12), 12);
  const hits = [word("broke", 14), word("five", 14.5), word("purpose", 15.5), word("checked", 16), word("each", 17.4)];
  const k = hits.reduce((acc, h, i) => (frame >= h - 10 ? i : acc), 0);
  const angle = interpolate(frame, [hits[k] - 10, hits[k], hits[k] + 8], [-55, 4, -30], { extrapolateLeft: "clamp", extrapolateRight: "clamp" });
  const hammerOn = inn(hits[0] - 12, 8) * (1 - inn(hits[4] + 24, 10));

  // C: red, then green
  const rg = layer(tRed, tReview);
  const sRed = inn(word("fail", 20.5), 8);
  const sGreen = inn(word("pass", 21.5), 8);
  const butOnly = inn(tGreen, 14);

  // D: review against intent
  const rev = layer(tReview, tRace);
  const items = [
    { t: "the plan", at: word("plan", 30) },
    { t: "the rules", at: word("rules", 30.5) },
    { t: "the glossary", at: word("glossary", 31) },
  ];
  // E: the race it found
  const race = layer(tRace, tDone);
  const ev = [
    { t: "29.0 s", what: "A report starts arriving", sub: "the board copies the agent's state: live", col: c.text, at: word("report", 37.9) },
    { t: "30.0 s", what: "The clock ticks", sub: "the board marks the agent stale", col: c.fix, at: word("arrived", 38.5) },
    { t: "30.5 s", what: "The rest of the report lands", sub: "it decides from the old copy", col: c.decide, at: word("half", 39.4) },
  ];
  const result = inn(word("accepted", 40), 12);
  const noEdits = inn(word("nothing", 45.3), 12);

  // F: what to ask when it says done
  const done = layer(tDone);

  const ROW = 100;

  return (
    <>
      <HabitHeader n={4} title="Prove it works" color={c.prove} skills={["review-change", "map-states"]} />

      {/* A: a test is a yes/no question */}
      <div style={{ position: "absolute", left: L, top: 230, width: FULL, opacity: gate }}>
        <Label>A real test from AgentBoard slice 1</Label>
        <div style={{ display: "flex", alignItems: "center", justifyContent: "space-between", marginTop: 30 }}>
          <Card accent={c.decide} style={{ width: 500, minHeight: 230, padding: "30px 34px", ...rise(given, 16) }}>
            <Label color={c.decide}>Given this</Label>
            <div style={{ fontSize: 46, fontWeight: 700, marginTop: 14, lineHeight: 1.2 }}>A report with a wrong token</div>
          </Card>
          <Arrow on={given} />
          <Card style={{ width: 300, minHeight: 230, padding: "30px 28px", textAlign: "center", display: "flex", flexDirection: "column", justifyContent: "center", ...rise(given, 16) }}>
            <Label>runs through</Label>
            <div style={{ fontFamily: fonts.mono, fontSize: 42, fontWeight: 700, marginTop: 14 }}>your code</div>
          </Card>
          <Arrow on={getThat} />
          <Card accent={c.prove} style={{ width: 500, minHeight: 230, padding: "30px 34px", ...rise(getThat, 16) }}>
            <Label color={c.prove}>Do we get that?</Label>
            <div style={{ fontSize: 46, fontWeight: 700, marginTop: 14, lineHeight: 1.2 }}>
              Rejected with <span style={{ fontFamily: fonts.mono }}>401</span>, nothing stored
            </div>
          </Card>
          <div style={{ display: "flex", flexDirection: "column", gap: 34, opacity: getThat }}>
            <Light on={flicker === -1 ? getThat : flicker === 0 ? 1 : 0} color={c.build} label="PASS" />
            <Light on={flicker === 1 ? 1 : 0} color={c.fix} label="FAIL" />
          </div>
        </div>
        <div style={{ marginTop: 110, textAlign: "center", fontFamily: fonts.display, fontWeight: 700, fontSize: 80, ...rise(couldFail, 24) }}>
          Could it <span style={{ color: c.fix }}>fail</span>?
          <div style={{ color: c.dim, fontWeight: 500, fontSize: 46, marginTop: 10 }}>If it can't, it proves nothing.</div>
        </div>
      </div>
      <WordCard at={word("test", 1.9)} until={word("could", 8.5) - 4} term="Test" def="A small program that runs your code and says pass or fail." color={c.prove} style={{ position: "absolute", left: L, top: 640 }} />

      {/* B: break it on purpose */}
      <div style={{ position: "absolute", left: L, top: 160, width: FULL, opacity: brk }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 64, color: c.build, ...rise(passed, 14) }}>8 / 8 tests passed on the first run</span>
          <span
            style={{
              fontFamily: fonts.mono,
              fontWeight: 700,
              fontSize: 38,
              color: c.decide,
              padding: "8px 20px",
              borderRadius: 12,
              border: `3px solid ${c.decide}`,
              transform: `rotate(-4deg) scale(${0.8 + 0.2 * sus})`,
              opacity: sus,
            }}
          >
            suspicious?
          </span>
        </div>
        <Label style={{ marginTop: 26 }}>So it broke the code five ways, on purpose</Label>
        <div style={{ position: "relative", marginTop: 18, width: 1440 }}>
          {BREAKS.map((b, i) => {
            const hit = inn(hits[i], 8);
            return (
              <div
                key={b}
                style={{
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  height: ROW - 14,
                  marginBottom: 14,
                  padding: "0 32px",
                  borderRadius: 14,
                  background: hit > 0.5 ? "rgba(255,107,90,.12)" : c.panel,
                  border: `2px solid ${hit > 0.5 ? `${c.fix}99` : c.line}`,
                  opacity: 0.35 + 0.65 * inn(hits[i] - 14, 8),
                }}
              >
                <span style={{ fontSize: 34, fontWeight: 600 }}>
                  <span style={{ color: c.faint, fontFamily: fonts.mono, marginRight: 24 }}>{i + 1}</span>
                  {b}
                </span>
                <span style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 32, color: c.fix, opacity: hit }}>a test failed ✓</span>
              </div>
            );
          })}
          {/* the hammer */}
          <svg
            width={240}
            height={240}
            viewBox="0 0 160 160"
            style={{
              position: "absolute",
              left: 1450,
              top: k * ROW - 110,
              opacity: hammerOn,
              transform: `rotate(${angle}deg)`,
              transformOrigin: "180px 210px",
            }}
          >
            <rect x={112} y={40} width={14} height={110} rx={6} fill="#B98A5A" />
            <rect x={70} y={22} width={92} height={36} rx={8} fill={c.dim} />
            <rect x={62} y={26} width={14} height={28} rx={4} fill={c.text} />
          </svg>
        </div>
        <div style={{ marginTop: 10, fontSize: 34, color: c.dim, opacity: inn(hits[4] + 10, 12) }}>
          Each break was caught, then the original code was put back.
        </div>
      </div>

      {/* C: red, then green */}
      <div style={{ position: "absolute", left: L, top: 250, width: FULL, opacity: rg }}>
        <Label>Better still: test first</Label>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 30 }}>
          {[
            { n: 1, t: "Write the test", on: inn(word("write", 19.2), 12), col: c.text },
            { n: 2, t: "Watch it fail", on: sRed, col: c.fix },
            { n: 3, t: "Make it pass", on: sGreen, col: c.build },
          ].map((s) => (
            <Card key={s.n} accent={s.col} style={{ width: 560, height: 330, padding: "34px 38px", ...rise(s.on, 18) }}>
              <div style={{ fontFamily: fonts.mono, fontSize: 30, color: s.col }}>STEP {s.n}</div>
              <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 64, marginTop: 10 }}>{s.t}</div>
              {s.n > 1 ? (
                <div style={{ marginTop: 40 }}>
                  <Light on={s.on} color={s.col} label={s.n === 2 ? "RED" : "GREEN"} size={96} />
                </div>
              ) : null}
            </Card>
          ))}
        </div>
        <div style={{ marginTop: 90, textAlign: "center", fontFamily: fonts.display, fontWeight: 700, fontSize: 68, ...rise(butOnly, 24) }}>
          But green only proves <span style={{ color: c.decide }}>what you thought to check.</span>
        </div>
      </div>

      {/* D: review against what you agreed */}
      <div style={{ position: "absolute", left: L, top: 270, width: 900, opacity: rev }}>
        <Label color={c.prove}>review-change reads the change against</Label>
        <div style={{ marginTop: 34, display: "flex", flexDirection: "column", gap: 26 }}>
          {items.map((it) => (
            <div key={it.t} style={{ display: "flex", alignItems: "center", gap: 28, fontFamily: fonts.display, fontSize: 72, fontWeight: 700, ...rise(inn(it.at, 12), 14) }}>
              <span style={{ width: 70, height: 70, borderRadius: 16, border: `5px solid ${c.prove}`, display: "inline-flex", alignItems: "center", justifyContent: "center", fontSize: 48, color: c.prove }}>✓</span>
              {it.t}
            </div>
          ))}
        </div>
        <div style={{ marginTop: 36, fontSize: 40, color: c.dim, opacity: inn(word("glossary", 31) + 10, 12) }}>…not only against the code.</div>
      </div>
      <WordCard at={word("review", 28)} until={tRace} term="Review" def="Reading a change to find problems before it ships." color={c.prove} style={{ position: "absolute", left: 1120, top: 400, width: 640 }} />

      {/* E: the race the review found */}
      <div style={{ position: "absolute", left: L, top: 160, width: FULL, opacity: race }}>
        <div style={{ display: "flex", alignItems: "center", gap: 30 }}>
          <span style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 40, color: c.build, padding: "8px 20px", borderRadius: 12, background: `${c.build}1f`, border: `2px solid ${c.build}66`, ...rise(inn(word("twenty", 33), 12), 10) }}>
            20 / 20 tests ✓
          </span>
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 56, color: c.fix, ...rise(inn(word("bug", 36), 12), 10) }}>…and one real bug nobody planted</span>
        </div>
        <Card accent={c.prove} style={{ marginTop: 30, padding: "30px 44px 34px" }}>
          <Label>What review-change reproduced with a timed script</Label>
          <div style={{ position: "relative", height: 330, marginTop: 24 }}>
            <div style={{ position: "absolute", left: 10, right: 10, top: 236, height: 5, background: c.line2, opacity: inn(ev[0].at, 12) }} />
            {ev.map((e, i) => (
              <div key={e.t} style={{ position: "absolute", left: 10 + i * 570, top: 0, width: 520, ...rise(inn(e.at, 12), 12) }}>
                <div style={{ fontSize: 44, fontWeight: 700, color: e.col, lineHeight: 1.15, height: 108 }}>{e.what}</div>
                <div style={{ fontSize: 32, color: c.dim, marginTop: 6, lineHeight: 1.25, height: 90 }}>{e.sub}</div>
                <div style={{ width: 30, height: 30, borderRadius: 15, background: e.col, marginTop: 14 }} />
                <div style={{ fontFamily: fonts.mono, fontSize: 32, color: c.faint, marginTop: 18 }}>{e.t}</div>
              </div>
            ))}
          </div>
          <div style={{ display: "flex", gap: 30, fontFamily: fonts.mono, fontSize: 40, fontWeight: 700, marginTop: 28, opacity: result }}>
            <span style={{ color: c.build }}>Report accepted ✓</span>
            <span style={{ color: c.faint }}>but</span>
            <span style={{ color: c.fix }}>agent still shows stale ✗</span>
          </div>
        </Card>
        <div style={{ display: "flex", alignItems: "center", gap: 30, marginTop: 34, ...rise(noEdits, 14) }}>
          <span style={{ fontFamily: fonts.mono, fontSize: 34, color: c.prove, padding: "8px 18px", borderRadius: 12, border: `2px solid ${c.prove}66` }}>files changed: 0</span>
          <span style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 58 }}>
            A review reports. <span style={{ color: c.decide }}>You decide.</span>
          </span>
        </div>
      </div>

      {/* F: when it says done */}
      <div style={{ position: "absolute", left: L, top: 280, width: FULL, opacity: done, textAlign: "center" }}>
        <Label>When an agent says “done”, ask</Label>
        <div style={{ display: "flex", justifyContent: "center", gap: 50, marginTop: 36 }}>
          {[
            { q: "Which checks ran?", at: word("which", 50.5) },
            { q: "What wasn't checked?", at: word("what", 51.6) },
          ].map((x) => (
            <Card key={x.q} accent={c.prove} style={{ width: 850, padding: "60px 40px", ...rise(inn(x.at, 14), 20) }}>
              <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 68, whiteSpace: "nowrap" }}>{x.q}</div>
            </Card>
          ))}
        </div>
        <div style={{ marginTop: 90 }}>
          <Takeaway at={word("checked", 52) + 4} color={c.prove} style={{ fontSize: 68 }}>
            A test only counts <span style={{ color: c.prove }}>if it could fail.</span>
          </Takeaway>
        </div>
      </div>
    </>
  );
};

// ─────────────────── Habit 5: investigate before you change ───────────────────

// payment_service (captures/undocumented): the support prompt, diagnose's reproduction,
// and the refund check before the fix (artifacts/fix-refund-cap.diff, removed lines; the
// GatewayError arguments are elided).
const SUPPORT = "Support says a customer got two refunds of 800 rupees on a 1,000 rupee Razorpay payment, so 1,600 went back. Why?";
const OLD_CODE: { text: string; hl?: boolean }[] = [
  { text: "refund_amount = (" },
  { text: "    refund_request.amount" },
  { text: "    if refund_request.amount" },
  { text: "    else payment.amount" },
  { text: ")" },
  { text: "if refund_amount > payment.amount:", hl: true },
  { text: "    raise GatewayError(…)" },
];
// Screen AI (captures/screen-ai): diagnose's three runs, each 77 passed.
const RUNS = [
  { setup: "Warm compile cache", server: "started by Playwright", res: "77 passed" },
  { setup: "Cold compile cache", server: "started by Playwright", res: "77 passed" },
  { setup: "Warm cache", server: "a dev server it started", res: "77 passed" },
];

export const V2Investigate: React.FC = () => (
  <Scene id="v2-h5">
    <InvestigateBody />
  </Scene>
);

const InvestigateBody: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const word = useWord();
  const inn = useIn();
  const layer = useLayer();

  const tSymptom = cue("symptom");
  const tRefund = cue("refund");
  const tLine = cue("line");
  const tUnknown = cue("unknown");
  const tSaid = cue("said");
  const tLesson = cue("lesson");

  // A: symptom vs cause
  const a = layer(tSymptom - 6, tRefund);
  const sym = inn(word("symptom", 4.8), 14);
  const cause = inn(word("cause", 6.3), 14);
  const advice = inn(word("report", 8), 14);
  const chase = inn(word("chase", 11), 12);

  // B/C: the refund bug
  const bug = layer(tRefund, tUnknown);
  const typed = Math.max(0, Math.floor((frame - (tRefund + 6)) * 2.2));
  const payBar = inn(word("payment", 16.4), 16);
  const r1 = inn(word("made", 19.2), 14);
  const r2 = inn(word("again", 19.8), 14);
  const over = inn(word("sixteen", 21.2), 14);
  const reproLine = inn(word("diagnose", 18), 12) * (1 - inn(tLine, 12));
  const code = inn(tLine + 4, 16);
  const hl = inn(word("checked", 27), 12);
  const nothing = inn(word("nothing", 28.3), 12);

  // D: I don't know yet
  const d = layer(tUnknown);
  const runAt = (i: number) => word("three", 37.8) + 8 + i * 14;
  const said = inn(tSaid, 14);

  // chart geometry: ₹1,000 = 360 px, bars stand on y = BASE
  const PX = 0.36;
  const BASE = 920;
  const BAR = 210;
  const PAY_X = L;
  const REF_X = L + 250;
  const RIGHT = 1040; // left edge of the right column
  const RW = 1840 - RIGHT;

  return (
    <>
      <HabitHeader n={5} title="Investigate before you change" color={c.fix} skills={["diagnose"]} />

      {/* A: symptom vs cause */}
      <div style={{ position: "absolute", left: L, top: 220, width: FULL, opacity: a }}>
        <div style={{ display: "flex", justifyContent: "space-between" }}>
          <Card accent={c.fix} style={{ width: 860, padding: "36px 42px", ...rise(sym, 18) }}>
            <Label color={c.fix}>Symptom</Label>
            <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 76, marginTop: 10 }}>What you see</div>
            <div style={{ fontSize: 38, color: c.dim, marginTop: 18, lineHeight: 1.3 }}>“A customer got more money back than they paid.”</div>
          </Card>
          <Card accent={c.faint} style={{ width: 860, padding: "36px 42px", ...rise(cause, 18) }}>
            <Label>Cause</Label>
            <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 76, marginTop: 10 }}>Why it happens</div>
            <div style={{ fontSize: 38, color: c.dim, marginTop: 18, lineHeight: 1.3 }}>Unknown, until someone investigates.</div>
          </Card>
        </div>
        <div style={{ display: "flex", justifyContent: "center", gap: 90, marginTop: 90, fontFamily: fonts.display, fontWeight: 700, fontSize: 66, ...rise(advice, 20) }}>
          <span>
            <span style={{ color: c.build }}>✓</span> Report the symptom
          </span>
          <span style={{ opacity: 0.4 + 0.6 * inn(word("don't", 9), 12) }}>
            <span style={{ color: c.fix }}>✗</span> Don't name your guess
          </span>
        </div>
        <div style={{ marginTop: 30, textAlign: "center", fontSize: 40, color: c.dim, opacity: chase }}>A guess in the prompt is where the agent starts looking.</div>
      </div>

      {/* B: the support prompt */}
      <div style={{ position: "absolute", left: L, top: 150, width: FULL, opacity: bug }}>
        <Label>payment_service · the prompt: a symptom and “Why?”</Label>
        <div style={{ marginTop: 12, padding: "18px 28px", borderRadius: 14, background: "#06090D", border: `1px solid ${c.line2}`, fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.4, minHeight: 120 }}>
          <span style={{ color: c.build }}>› </span>
          {SUPPORT.slice(0, typed)}
          {typed < SUPPORT.length ? <span style={{ color: c.dim }}>▍</span> : null}
        </div>
      </div>

      {/* B: the bar chart */}
      <div style={{ position: "absolute", left: 0, top: 0, width: RIGHT - 20, height: 1080, opacity: bug }}>
        {/* payment bar, labelled inside */}
        <div
          style={{
            position: "absolute",
            left: PAY_X,
            top: BASE - 1000 * PX * payBar,
            width: BAR,
            height: 1000 * PX * payBar,
            borderRadius: "12px 12px 0 0",
            background: `${c.prove}cc`,
            display: "flex",
            flexDirection: "column",
            justifyContent: "flex-end",
            alignItems: "center",
            paddingBottom: 20,
            overflow: "hidden",
          }}
        >
          <div style={{ fontSize: 32, fontWeight: 700, color: c.bg }}>Payment</div>
          <div style={{ fontFamily: fonts.mono, fontSize: 40, fontWeight: 700, color: c.bg }}>₹1,000</div>
        </div>
        {/* refunds stack */}
        {[r1, r2].map((r, i) => {
          const h = 800 * PX;
          const top = BASE - h * (i + 1);
          return (
            <div
              key={i}
              style={{
                position: "absolute",
                left: REF_X,
                top: top + (1 - r) * -60,
                width: BAR,
                height: h - 4,
                borderRadius: 12,
                opacity: r,
                background: i === 1 && over > 0.5 ? `${c.fix}dd` : `${c.decide}cc`,
                display: "flex",
                flexDirection: "column",
                alignItems: "center",
                justifyContent: "center",
                fontFamily: fonts.mono,
                fontSize: 34,
                fontWeight: 700,
                color: c.bg,
              }}
            >
              <span style={{ fontFamily: fonts.body, fontSize: 30 }}>refund {i + 1}</span>
              ₹800
            </div>
          );
        })}
        {/* the payment line */}
        <div style={{ position: "absolute", left: PAY_X - 20, top: BASE - 1000 * PX, width: REF_X + BAR - PAY_X + 50, borderTop: `4px dashed ${c.prove}`, opacity: payBar }} />
        <div style={{ position: "absolute", left: REF_X + BAR + 30, top: BASE - 1000 * PX - 24, fontSize: 32, color: c.prove, opacity: payBar, whiteSpace: "nowrap" }}>what was paid</div>
        <div style={{ position: "absolute", left: REF_X + BAR + 30, top: BASE - 1600 * PX + 20, whiteSpace: "nowrap", ...rise(over, 12) }}>
          <div style={{ fontFamily: fonts.mono, fontSize: 34, fontWeight: 700, color: c.fix }}>₹1,600 refunded</div>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 60, color: c.fix, marginTop: 4 }}>₹600 too much</div>
        </div>
      </div>

      {/* B: the reproduction */}
      <div style={{ position: "absolute", left: RIGHT, top: 340, width: RW, ...rise(reproLine * bug, 18) }}>
        <Label>Diagnose reproduced it first</Label>
        <div style={{ marginTop: 14, padding: "22px 28px", borderRadius: 14, background: "#06090D", border: `1px solid ${c.fix}66`, fontFamily: fonts.mono, fontSize: 30, lineHeight: 1.45, color: c.fix }}>
          refunds sent to Razorpay (paise): [80000, 80000] total: 160000 payment: 100000
        </div>
        <div style={{ marginTop: 22, fontSize: 36, color: c.dim, opacity: inn(word("sixteen", 21.2) + 6, 12) }}>Seen happening, before any explanation.</div>
      </div>
      <WordCard at={word("happen", 19.4)} until={tLine} term="Reproduce" def="Make the bug happen again, on purpose, so you can watch it." color={c.fix} style={{ position: "absolute", left: RIGHT, top: 720, width: RW }} />

      {/* C: the line */}
      <div style={{ position: "absolute", left: RIGHT, top: 330, width: RW, opacity: code * bug }}>
        <Card accent={c.fix} style={{ ...rise(code, 18) }}>
          <div style={{ padding: "14px 26px", fontFamily: fonts.mono, fontSize: 24, color: c.dim, borderBottom: `1px solid ${c.line}` }}>services/payment.py · before the fix</div>
          <div style={{ padding: "12px 0 16px", fontFamily: fonts.mono, fontSize: 26, lineHeight: 1.5 }}>
            {OLD_CODE.map((l, i) => (
              <div key={i} style={{ whiteSpace: "pre", padding: "0 26px", color: l.hl && hl > 0.5 ? c.text : c.dim, background: l.hl ? `rgba(255,107,90,${0.18 * hl})` : "transparent" }}>
                {l.text}
              </div>
            ))}
          </div>
        </Card>
        <div style={{ marginTop: 12, fontSize: 32, fontWeight: 600, lineHeight: 1.25 }}>
          <div style={{ opacity: hl }}>
            <span style={{ color: c.fix }}>↑</span> Compares this one refund with the payment…
          </div>
          <div style={{ opacity: nothing, color: c.fix }}>…and never adds up the refunds already made.</div>
        </div>
      </div>
      <WordCard
        at={word("line", 24.8) + 20}
        until={tUnknown}
        term="Root cause"
        def="The real reason, not the first thing you see."
        color={c.fix}
        style={{ position: "absolute", left: RIGHT, top: 808, width: RW, padding: "12px 24px 14px" }}
      />

      {/* D: I don't know yet */}
      <div style={{ position: "absolute", left: L, top: 210, width: FULL, opacity: d }}>
        <Label>Screen AI · a parallel test run failed across unrelated tests</Label>
        <div style={{ display: "flex", justifyContent: "space-between", marginTop: 24 }}>
          <Card accent={c.build} style={{ width: 900, padding: "28px 36px 34px" }}>
            <Label>Diagnose tried three setups</Label>
            {RUNS.map((r, i) => (
              <div key={r.setup} style={{ display: "flex", justifyContent: "space-between", alignItems: "baseline", marginTop: 22, ...rise(inn(runAt(i), 12), 10) }}>
                <span>
                  <span style={{ fontSize: 38, fontWeight: 700 }}>{r.setup}</span>
                  <div style={{ color: c.dim, fontSize: 30 }}>{r.server}</div>
                </span>
                <span style={{ fontFamily: fonts.mono, fontWeight: 700, fontSize: 44, color: c.build }}>{r.res}</span>
              </div>
            ))}
          </Card>
          <Card accent={c.fix} style={{ width: 820, padding: "30px 38px", ...rise(said, 18) }}>
            <Label color={c.fix}>What it said</Label>
            <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 56, lineHeight: 1.15, marginTop: 14 }}>“I couldn't reproduce this, so I can't tell you the cause yet.”</div>
            <div style={{ fontSize: 32, color: c.dim, marginTop: 20, lineHeight: 1.3, opacity: inn(word("evidence", 43.8), 12) }}>
              Then it named what would confirm or reject its best guess: the failure messages.
            </div>
          </Card>
        </div>
        <div style={{ marginTop: 56, textAlign: "center" }}>
          <Takeaway at={tLesson} color={c.fix} style={{ fontSize: 62 }}>
            “I don't know yet, and here's how we'd find out”
            <br />
            <span style={{ color: c.fix }}>beats a confident guess.</span>
          </Takeaway>
        </div>
      </div>
    </>
  );
};
