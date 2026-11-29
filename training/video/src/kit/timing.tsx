import React, { createContext, useContext } from "react";
import { Easing, getRemotionEnvironment, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";
import manifest from "../../public/vo/manifest.json";

export type VoEntry = { duration: number; cues: Record<string, number>; words: [string, number, number][] };
export const vo = manifest as unknown as Record<string, VoEntry>;

export const LEAD_IN = 12; // frames of silence before narration starts in each scene
export const TAIL = 18; // frames after narration ends

export const sceneFrames = (id: string, fps = 30) => {
  const e = vo[id];
  if (!e) return 5 * fps;
  return Math.ceil(e.duration * fps) + LEAD_IN + TAIL;
};

const SceneCtx = createContext<string>("");
export const SceneIdProvider: React.FC<{ id: string; children: React.ReactNode }> = ({ id, children }) => (
  <SceneCtx.Provider value={id}>{children}</SceneCtx.Provider>
);

/** Frame (scene-relative) at which a narration cue is spoken. Falls back to `fallback` seconds. */
export const useCue = () => {
  const id = useContext(SceneCtx);
  const { fps } = useVideoConfig();
  return (name: string, fallbackSec = 0) => {
    const t = vo[id]?.cues?.[name];
    return Math.round((t ?? fallbackSec) * fps) + LEAD_IN;
  };
};

export const useSceneId = () => useContext(SceneCtx);

const ease = Easing.bezier(0.16, 1, 0.3, 1);

/** 0→1 progress starting at `at` over `dur` frames, eased. */
export const useIn = () => {
  const frame = useCurrentFrame();
  return (at: number, dur = 18) =>
    interpolate(frame, [at, at + dur], [0, 1], {
      extrapolateLeft: "clamp",
      extrapolateRight: "clamp",
      easing: ease,
    });
};

/** Common entrance: fade + rise. */
export const rise = (p: number, dist = 24): React.CSSProperties => ({
  opacity: p,
  translate: `0px ${(1 - p) * dist}px`,
});

/** Path to a file in public/: staticFile() in Studio and renders, a relative URL inside the Player page. */
export const asset = (p: string) => (getRemotionEnvironment().isPlayer ? p : staticFile(p));

/** Frame (scene-relative) at which `word` is first spoken at or after `afterSec`. Falls back to `fallbackSec`. */
export const useWord = () => {
  const id = useContext(SceneCtx);
  const { fps } = useVideoConfig();
  return (word: string, afterSec = 0, fallbackSec = 0) => {
    const w = vo[id]?.words?.find(([t, s]) => s >= afterSec - 0.01 && t.toLowerCase() === word.toLowerCase());
    return Math.round((w ? w[1] : fallbackSec) * fps) + LEAD_IN;
  };
};
