import React from "react";
import { useCurrentFrame } from "remotion";
import { Scene } from "../../kit/Scene";
import { c, fonts } from "../../kit/theme";
import { rise, useCue, useIn, useWord } from "../../kit/timing";
import { HabitHeader, Takeaway, WordCard } from "../../kit/v2";

// AgentBoard's first step list (docs/decisions.md) was four layers, bottom to top.
// Slice 1 of the slice map (docs/plans/slice-map.md) cuts through all four.
const LAYERS = [
  { name: "Dashboard", word: "dashboard", col: "#3B7BC4", slice: "visible on the board", sliceWord: "visible" },
  { name: "State", word: "state", col: "#7A5BC2", slice: "only “last seen”, no stale or offline yet", sliceWord: "plain" },
  { name: "Reporting", word: "reporting", col: "#2E9C72", slice: "through the real network path", sliceWord: "reporting" },
  { name: "Registration", word: "registration", col: "#B5832F", slice: "one agent", sliceWord: "one" },
];

const DONE_WHEN = [
  "The sample agent script, run from a host outside our network, appears on the board within 10 s.",
  "Its status string changes within 10 s when the script changes it.",
  "A report with a wrong token is rejected and doesn't change the board.",
  "The dashboard can't be reached from the public internet.",
];

const CAKE_X = 110;
const CAKE_Y = 250;
const CAKE_W = 760;
const LAYER_H = 118;
const SLICE_X = 520; // where the knife cuts, relative to the cake
const SLICE_W = 110;

export const V2Slice: React.FC = () => (
  <Scene id="v2-h3">
    <SliceBody />
  </Scene>
);

const SliceBody: React.FC = () => {
  const frame = useCurrentFrame();
  const cue = useCue();
  const word = useWord();
  const inn = useIn();

  const tLayers = cue("layers");
  const tCake = cue("cake");
  const tDone = cue("done");
  const tPrompt = cue("prompt");

  // layer i (top=0) lands when its name is said; bottom layer first
  const layerAt = (i: number) => word(LAYERS[i].word, 5);
  const nothing = inn(word("nothing", 9), 14) * (1 - inn(tCake, 14));

  // knife comes down on "cut", slice slides out right
  const tCut = word("cut", 15);
  const knife = inn(tCut, 22);
  const out = inn(tCut + 24, 26);
  const sliceDX = out * 380;
  const sliceScale = 1 + out * 0.08;
  const cakeDim = 1 - 0.55 * out;

  const annotate = (i: number) => inn(word(LAYERS[i].sliceWord, 18), 14) * (1 - inn(tDone, 12));
  const doneP = inn(tDone + 4, 18);
  const doneHi = inn(word("here", 30), 12);
  const promptP = inn(tPrompt, 16);
  const typed = Math.max(0, Math.floor((frame - word("build", 37)) * 1.6));
  const PROMPT = "Build slice 1 of docs/plans/register-agent.md. Prove it with a test, mark it done, stop.";
  const shown = PROMPT.slice(0, typed);
  const stopHi = inn(word("stop", 40), 10);

  return (
    <>
      <HabitHeader n={3} title="Build one thin slice" color={c.build} skills={["shape-change"]} />

      {/* the cake */}
      <div style={{ position: "absolute", left: CAKE_X, top: CAKE_Y, width: CAKE_W, height: LAYER_H * 4, transform: `scale(${1 - 0.36 * inn(tDone, 22)})`, transformOrigin: "0px 0px" }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 20, letterSpacing: 2, color: c.faint, position: "absolute", top: -46, opacity: inn(tLayers, 14) }}>
          FIRST PLAN · BUILT IN LAYERS
        </div>
        {LAYERS.map((l, i) => {
          const p = inn(layerAt(i), 16);
          return (
            <div
              key={l.name}
              style={{
                position: "absolute",
                left: 0,
                top: i * LAYER_H,
                width: CAKE_W,
                height: LAYER_H - 6,
                borderRadius: i === 0 ? "26px 26px 8px 8px" : 8,
                background: l.col,
                opacity: p * cakeDim,
                translate: `0px ${(1 - p) * -40}px`,
                display: "flex",
                alignItems: "center",
                paddingLeft: 30,
                fontFamily: fonts.display,
                fontWeight: 700,
                fontSize: 38,
                color: "rgba(255,255,255,.92)",
                boxShadow: "inset 0 -10px 0 rgba(0,0,0,.18)",
              }}
            >
              {l.name}
              <span style={{ position: "absolute", right: 26, fontFamily: fonts.mono, fontSize: 20, fontWeight: 500, color: "rgba(255,255,255,.75)", opacity: nothing }}>
                {i === 0 ? "first thing you can see" : "nothing to see yet"}
              </span>
            </div>
          );
        })}
        {/* the knife */}
        <div
          style={{
            position: "absolute",
            left: SLICE_X - 3,
            top: -60,
            width: 6,
            height: (LAYER_H * 4 + 90) * knife,
            background: c.text,
            borderRadius: 3,
            opacity: knife * (1 - out),
            boxShadow: `0 0 24px ${c.text}`,
          }}
        />
        {/* the slice: same layers, thin, sliding out */}
        <div
          style={{
            position: "absolute",
            left: SLICE_X,
            top: 0,
            width: SLICE_W,
            height: LAYER_H * 4,
            transform: `translateX(${sliceDX}px) scale(${sliceScale})`,
            transformOrigin: "left center",
            opacity: knife,
            filter: `drop-shadow(0 0 ${30 * out}px ${c.build}aa)`,
          }}
        >
          {LAYERS.map((l, i) => (
            <div
              key={l.name}
              style={{
                position: "absolute",
                left: 0,
                top: i * LAYER_H,
                width: SLICE_W,
                height: LAYER_H - 6,
                borderRadius: i === 0 ? "16px 16px 6px 6px" : 6,
                background: l.col,
                outline: `${3 * out}px solid ${c.build}`,
                boxShadow: "inset 0 -10px 0 rgba(0,0,0,.18)",
              }}
            />
          ))}
        </div>
        {/* what slice 1 had in each layer */}
        {LAYERS.map((l, i) => (
          <div
            key={l.name}
            style={{
              position: "absolute",
              left: SLICE_X + 380 + SLICE_W + 30,
              top: i * LAYER_H + LAYER_H / 2 - 22,
              whiteSpace: "nowrap",
              fontSize: 31,
              fontWeight: 600,
              color: c.text,
              ...rise(annotate(i), 14),
            }}
          >
            <span style={{ color: c.build, marginRight: 12 }}>←</span>
            {l.slice}
          </div>
        ))}
        <div
          style={{
            position: "absolute",
            left: SLICE_X + 380 - 40,
            top: LAYER_H * 4 + 24,
            fontFamily: fonts.mono,
            fontSize: 20,
            letterSpacing: 2,
            whiteSpace: "nowrap",
            color: c.build,
            opacity: inn(tCut + 40, 14),
          }}
        >
          SLICE 1 · WORKS END TO END
        </div>
      </div>

      <WordCard
        at={word("slice", 18)}
        until={word("plain", 23)}
        term="Slice"
        def="A thin piece of the product that works end to end."
        color={c.build}
        style={{ position: "absolute", left: 110, top: 790 }}
      />
      <WordCard
        at={word("plain", 23)}
        until={tDone}
        term="Walking skeleton"
        def="What the plan calls slice 1: the smallest version that runs the whole path."
        color={c.build}
        style={{ position: "absolute", left: 110, top: 790, width: 760 }}
      />

      {/* done when */}
      <div
        style={{
          position: "absolute",
          left: 1000,
          top: 210,
          width: 840,
          borderRadius: 16,
          background: c.panel,
          border: `1px solid ${c.line}`,
          borderTop: `3px solid ${c.record}`,
          boxShadow: "0 30px 80px rgba(0,0,0,.45)",
          ...rise(doneP * (1 - inn(tPrompt, 14)), 30),
        }}
      >
        <div style={{ padding: "14px 24px", fontFamily: fonts.mono, fontSize: 20, color: c.dim, borderBottom: `1px solid ${c.line}` }}>docs/plans/slice-map.md · slice 1</div>
        <div style={{ padding: "18px 28px 24px" }}>
          <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 36, color: c.record }}>Done when</div>
          {DONE_WHEN.map((d, i) => (
            <div
              key={i}
              style={{
                display: "flex",
                gap: 14,
                fontSize: 27,
                lineHeight: 1.35,
                marginTop: 14,
                padding: "6px 10px",
                margin: "14px -10px 0",
                borderRadius: 8,
                background: i === 0 ? `rgba(184,146,255,${0.16 * doneHi})` : "transparent",
                opacity: inn(tDone + 10 + i * 8, 12),
                color: i === 0 || doneHi < 0.5 ? c.text : c.dim,
              }}
            >
              <span style={{ color: c.record, fontFamily: fonts.mono }}>☐</span>
              <span>{d}</span>
            </div>
          ))}
        </div>
      </div>

      {/* the prompt */}
      <div style={{ position: "absolute", left: 1000, top: 250, width: 840, ...rise(promptP, 24) }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 20, letterSpacing: 2, color: c.faint, marginBottom: 14 }}>THE PROMPT FOR EVERY SLICE</div>
        <div
          style={{
            padding: "26px 30px",
            borderRadius: 16,
            background: "#06090D",
            border: `1px solid ${c.line2}`,
            fontFamily: fonts.mono,
            fontSize: 32,
            lineHeight: 1.45,
            minHeight: 210,
          }}
        >
          <span style={{ color: c.build }}>› </span>
          {shown.endsWith("stop.") ? (
            <>
              {shown.slice(0, -5)}
              <span style={{ color: c.decide, background: `rgba(245,181,68,${0.18 * stopHi})`, borderBottom: `3px solid rgba(245,181,68,${stopHi})` }}>stop</span>.
            </>
          ) : (
            shown
          )}
          <span style={{ opacity: frame % 30 < 15 ? 1 : 0, color: c.dim }}>▍</span>
        </div>
        <div style={{ marginTop: 50 }}>
          <Takeaway at={word("one", 42.5)} color={c.build} style={{ fontSize: 60 }}>
            One slice, <span style={{ color: c.build }}>then you look.</span>
          </Takeaway>
        </div>
      </div>
    </>
  );
};
