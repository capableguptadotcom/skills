import React from "react";
import { S01Cold, S02Skill, S03Pack, S04Loop, S05Questions } from "./scenes/Intro";
import { C1Compare, C1Develop, C1Diagnose, C1Explore, C1Handoff, C1Intro, C1Lost, C1Plan, C1Research, C1Review, C1Slices, C1Traps, C1Wiki } from "./scenes/NewProject";
import { C2Diagnose, C2Docs, C2Intro, C2PlanAsk, C2PlanDoc, C2Review, C2Slice1, C2Slice2, C2Why } from "./scenes/Documented";
import { C3Diagnose, C3Fix, C3Grill, C3Intro, C3Plan, C3Recover } from "./scenes/Inherited";
import { S90Cheat, S91Read, S92Mistakes, S93Close } from "./scenes/Outro";

export type SceneDef = { id: string; label: string; C: React.FC };
export type Chapter = { id: string; title: string; blurb: string; scenes: SceneDef[] };

export const CHAPTERS: Chapter[] = [
  {
    id: "model",
    title: "How to think about it",
    blurb: "What a skill is, the pack, the loop, three questions",
    scenes: [
      { id: "s01-cold", label: "The slow part", C: S01Cold },
      { id: "s02-skill", label: "What a skill is", C: S02Skill },
      { id: "s03-pack", label: "The pack", C: S03Pack },
      { id: "s04-loop", label: "The loop", C: S04Loop },
      { id: "s05-questions", label: "Three questions", C: S05Questions },
    ],
  },
  {
    id: "new-project",
    title: "New project",
    blurb: "AgentBoard from one sentence to reviewed code",
    scenes: [
      { id: "c1-01", label: "The idea", C: C1Intro },
      { id: "c1-02", label: "Explore: grill me", C: C1Explore },
      { id: "c1-03", label: "Explore: the holes", C: C1Traps },
      { id: "c1-04", label: "Research and discussion", C: C1Research },
      { id: "c1-05", label: "The lost idea", C: C1Lost },
      { id: "c1-06", label: "Slice map", C: C1Slices },
      { id: "c1-07", label: "Write it down", C: C1Wiki },
      { id: "c1-08", label: "Plan one slice", C: C1Plan },
      { id: "c1-09", label: "With vs without the skill", C: C1Compare },
      { id: "c1-10", label: "Build, slice by slice", C: C1Develop },
      { id: "c1-11", label: "A planted bug", C: C1Diagnose },
      { id: "c1-12", label: "Review vs intent", C: C1Review },
      { id: "c1-13", label: "Handoff", C: C1Handoff },
    ],
  },
  {
    id: "inherited",
    title: "Inherited codebase",
    blurb: "payment_service: recover the system, decide the gaps, fix a real bug",
    scenes: [
      { id: "c3-01", label: "The repo", C: C3Intro },
      { id: "c3-02", label: "Recover the system", C: C3Recover },
      { id: "c3-03", label: "Decide the gaps", C: C3Grill },
      { id: "c3-04", label: "A bug report", C: C3Diagnose },
      { id: "c3-05", label: "“Fix it.”", C: C3Fix },
      { id: "c3-06", label: "Plan the next change", C: C3Plan },
    ],
  },
  {
    id: "documented",
    title: "Documented codebase",
    blurb: "Screen-AI: one feature, read the docs first, review against them",
    scenes: [
      { id: "c2-01", label: "The feature", C: C2Intro },
      { id: "c2-02", label: "A why question", C: C2Why },
      { id: "c2-03", label: "Plan: read first, then ask", C: C2PlanAsk },
      { id: "c2-04", label: "A plan that cites sources", C: C2PlanDoc },
      { id: "c2-05", label: "Slice 1: backend flag", C: C2Slice1 },
      { id: "c2-06", label: "Slice 2: on screen", C: C2Slice2 },
      { id: "c2-07", label: "Review vs glossary and ADRs", C: C2Review },
      { id: "c2-08", label: "Couldn't reproduce", C: C2Diagnose },
      { id: "c2-09", label: "Docs in the same diff", C: C2Docs },
    ],
  },
  {
    id: "cheatsheet",
    title: "Cheat sheet",
    blurb: "What to type, how to read the result, mistakes to avoid",
    scenes: [
      { id: "s90-cheatsheet", label: "What to type", C: S90Cheat },
      { id: "s91-read", label: "Reading what comes back", C: S91Read },
      { id: "s92-mistakes", label: "Four common mistakes", C: S92Mistakes },
      { id: "s93-close", label: "Install and close", C: S93Close },
    ],
  },
];

export const ALL_SCENES = CHAPTERS.flatMap((ch) => ch.scenes);
