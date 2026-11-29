import React from "react";
import { linearTiming, TransitionSeries } from "@remotion/transitions";
import { fade } from "@remotion/transitions/fade";
import { ALL_SCENES } from "./chapters";
import { sceneFrames } from "./kit/timing";

export const XFADE = 10;

export const totalFrames = () => ALL_SCENES.reduce((n, s) => n + sceneFrames(s.id), 0) - XFADE * (ALL_SCENES.length - 1);

/** Start frame of each scene inside the main timeline (for chapter navigation). */
export const sceneStarts = () => {
  const starts: Record<string, number> = {};
  let t = 0;
  for (const s of ALL_SCENES) {
    starts[s.id] = t;
    t += sceneFrames(s.id) - XFADE;
  }
  return starts;
};

export const Main: React.FC = () => (
  <TransitionSeries>
    {ALL_SCENES.flatMap((s, i) => {
      const seq = (
        <TransitionSeries.Sequence key={s.id} name={s.id} durationInFrames={sceneFrames(s.id)}>
          <s.C />
        </TransitionSeries.Sequence>
      );
      return i === 0
        ? [seq]
        : [<TransitionSeries.Transition key={`t-${s.id}`} presentation={fade()} timing={linearTiming({ durationInFrames: XFADE })} />, seq];
    })}
  </TransitionSeries>
);
