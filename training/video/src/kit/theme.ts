import { loadFont as loadDisplay } from "@remotion/google-fonts/SpaceGrotesk";
import { loadFont as loadBody } from "@remotion/google-fonts/Inter";
import { loadFont as loadMono } from "@remotion/google-fonts/JetBrainsMono";

export const fonts = {
  display: loadDisplay("normal", { weights: ["500", "700"], subsets: ["latin"] }).fontFamily,
  body: loadBody("normal", { weights: ["400", "500", "600", "700"], subsets: ["latin"] }).fontFamily,
  mono: loadMono("normal", { weights: ["400", "500", "700"], subsets: ["latin"] }).fontFamily,
};

export const c = {
  bg: "#0A0E13",
  bg2: "#0F151C",
  panel: "#121A23",
  panel2: "#17212C",
  line: "#223040",
  line2: "#2C3D50",
  text: "#E8EEF4",
  dim: "#93A1B0",
  faint: "#5B6B7C",
  // one colour per kind of work, used everywhere
  decide: "#F5B544", // shape-change, research, simulate-discussion
  record: "#B892FF", // project-wiki, handoff, plans
  build: "#3DDC97", // develop, simplify-code
  prove: "#5AB0FF", // review-change, tests, evidence
  fix: "#FF6B5A", // diagnose, failures
};

export type Kind = "decide" | "record" | "build" | "prove" | "fix";

export const skillKind: Record<string, Kind> = {
  "shape-change": "decide",
  research: "decide",
  "simulate-discussion": "decide",
  "deepen-prompt": "decide",
  "project-wiki": "record",
  handoff: "record",
  develop: "build",
  "simplify-code": "build",
  "review-change": "prove",
  diagnose: "fix",
  "map-states": "prove",
  "no skill needed": "build",
};

export const kindColor = (k: Kind) => c[k];
export const skillColor = (s: string) => c[skillKind[s] ?? "prove"];

export const W = 1920;
export const H = 1080;
export const FPS = 30;
