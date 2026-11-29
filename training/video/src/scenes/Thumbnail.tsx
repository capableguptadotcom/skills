import React from "react";
import { AbsoluteFill } from "remotion";
import { c, fonts } from "../kit/theme";
import { Backdrop } from "../kit/Scene";
import { FlowMap } from "../kit/FlowMap";

/** README thumbnail: a still that links to the video. */
export const Thumbnail: React.FC = () => (
  <AbsoluteFill style={{ fontFamily: fonts.body, color: c.text }}>
    <Backdrop />
    <div style={{ position: "absolute", left: 60, right: 60, top: 520, opacity: 0.4 }}>
      <FlowMap all showSkills />
    </div>
    <AbsoluteFill style={{ background: `linear-gradient(180deg, ${c.bg} 38%, ${c.bg}00 75%)` }} />
    <div style={{ position: "absolute", left: 110, top: 110, right: 110 }}>
      <div style={{ fontFamily: fonts.mono, fontSize: 30, letterSpacing: 3, color: c.decide }}>TRAINING VIDEO · 18 MIN · 5 CHAPTERS</div>
      <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 128, lineHeight: 1, letterSpacing: -3, marginTop: 26 }}>
        From idea to <span style={{ color: c.build }}>shipped code</span>
      </div>
      <div style={{ fontSize: 44, color: c.dim, marginTop: 30 }}>How to think with the skills pack. Real sessions, real prompts, real outputs.</div>
      <div style={{ display: "flex", gap: 18, marginTop: 44 }}>
        {[
          { t: "New project", col: c.decide },
          { t: "Inherited codebase", col: c.record },
          { t: "Documented codebase", col: c.prove },
          { t: "Cheat sheet", col: c.build },
        ].map((x) => (
          <span key={x.t} style={{ fontFamily: fonts.mono, fontSize: 28, fontWeight: 700, padding: "10px 22px", borderRadius: 12, color: x.col, background: `${x.col}1f`, border: `2px solid ${x.col}66` }}>
            {x.t}
          </span>
        ))}
      </div>
    </div>
    <div
      style={{
        position: "absolute",
        left: 845,
        top: 640,
        width: 230,
        height: 230,
        borderRadius: 115,
        background: c.text,
        boxShadow: "0 30px 90px rgba(0,0,0,.6)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
      }}
    >
      <div style={{ width: 0, height: 0, borderTop: "52px solid transparent", borderBottom: "52px solid transparent", borderLeft: `86px solid ${c.bg}`, marginLeft: 18 }} />
    </div>
  </AbsoluteFill>
);
