import React from "react";
import { V2Questions } from "./scenes/v2/Why";
import { V2Cost, V2Facts, V2Hook } from "./scenes/v2/WhyMore";
import { V2Decide, V2Loop, V2WriteDown } from "./scenes/v2/HabitsA";
import { V2Slice } from "./scenes/v2/Habits";
import { V2Investigate, V2Prove } from "./scenes/v2/HabitsB";
import { V2Cheat, V2Close, V2Where } from "./scenes/v2/Wrap";

export type SceneDef = { id: string; label: string; C: React.FC };
export type Chapter = { id: string; title: string; blurb: string; scenes: SceneDef[] };

/** v2: concept first, for people new to building software. Each scene is one idea, a picture of it, and real proof. */
export const CHAPTERS: Chapter[] = [
  {
    id: "why",
    title: "Why software goes wrong",
    blurb: "Code is the tip; the decisions underneath are the job",
    scenes: [
      { id: "v2-p1", label: "Code is the tip", C: V2Hook },
      { id: "v2-p2", label: "A feature is a pile of questions", C: V2Questions },
      { id: "v2-p3", label: "Later costs more", C: V2Cost },
      { id: "v2-p4", label: "Two facts about agents", C: V2Facts },
    ],
  },
  {
    id: "habits",
    title: "Five habits",
    blurb: "Decide, write it down, build thin, prove it, investigate",
    scenes: [
      { id: "v2-h0", label: "The loop and the skills", C: V2Loop },
      { id: "v2-h1", label: "1 · Decide before you build", C: V2Decide },
      { id: "v2-h2", label: "2 · Write it down", C: V2WriteDown },
      { id: "v2-h3", label: "3 · Build one thin slice", C: V2Slice },
      { id: "v2-h4", label: "4 · Prove it works", C: V2Prove },
      { id: "v2-h5", label: "5 · Investigate before you change", C: V2Investigate },
    ],
  },
  {
    id: "where",
    title: "Where you start",
    blurb: "New, inherited and documented codebases on one map",
    scenes: [{ id: "v2-w1", label: "Same loop, different door", C: V2Where }],
  },
  {
    id: "cheatsheet",
    title: "Cheat sheet",
    blurb: "What to type, and what a good answer looks like",
    scenes: [
      { id: "v2-c1", label: "What to type", C: V2Cheat },
      { id: "v2-c2", label: "Install and report", C: V2Close },
    ],
  },
];

export const ALL_SCENES = CHAPTERS.flatMap((ch) => ch.scenes);
