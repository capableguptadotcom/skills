import React from "react";
import { AbsoluteFill, useCurrentFrame } from "remotion";
import { c, fonts, skillColor } from "../kit/theme";
import { rise, useCue, useIn } from "../kit/timing";
import { ChapterTag, Chip, H1, Scene } from "../kit/Scene";

export const CHEATSHEET = [
  { cue: "r1", when: "New idea", type: "I want to build <idea>. Grill me before we design anything.", skill: "shape-change" },
  { cue: "r2", when: "Missing fact", type: "Research <question>. Cite sources.", skill: "research" },
  { cue: "r3", when: "Hard call", type: "/simulate-discussion should we <A> or <B>?", skill: "simulate-discussion" },
  { cue: "r4", when: "Record the system", type: "Create the project wiki from what we've decided. Mark anything undecided as Unknown.", skill: "project-wiki" },
  { cue: "r5", when: "Plan", type: "Plan the slice '<slice>' with the plan template. Save it to docs/plans/<slice>.md.", skill: "shape-change" },
  { cue: "r6", when: "Build", type: "Build slice 2 of docs/plans/<slice>.md. Prove it, mark it done, stop.", skill: "develop" },
  { cue: "r7", when: "Bug", type: "<symptom you saw>. Why?", skill: "diagnose" },
  { cue: "r8", when: "Review", type: "Review this branch against <plan>, the glossary and the decision records.", skill: "review-change" },
  { cue: "r9", when: "Stop for the day", type: "/handoff", skill: "handoff" },
];

export const S90Cheat: React.FC = () => (
  <Scene id="s90-cheatsheet">
    <S90Body />
  </Scene>
);

const S90Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "100px 110px" }}>
      <ChapterTag chapter="Cheat sheet" />
      <H1 style={{ fontSize: 64, marginTop: 20, ...rise(inn(4, 16)) }}>What to type</H1>
      <div style={{ marginTop: 30, display: "flex", flexDirection: "column", gap: 10 }}>
        {CHEATSHEET.map((r) => {
          const at = cue(r.cue, 3);
          const p = inn(at, 12);
          const next = CHEATSHEET[CHEATSHEET.indexOf(r) + 1];
          const isNow = frame >= at && (!next || frame < cue(next.cue, 99));
          return (
            <div
              key={r.cue}
              style={{
                display: "grid",
                gridTemplateColumns: "250px 1fr 290px",
                alignItems: "center",
                gap: 24,
                padding: "9px 20px",
                borderRadius: 12,
                background: isNow ? `${skillColor(r.skill)}14` : "transparent",
                border: `1px solid ${isNow ? `${skillColor(r.skill)}55` : c.line}`,
                opacity: frame >= at ? 0.55 + 0.45 * (isNow ? 1 : 0.4) : 0.12,
                ...rise(p, 8),
              }}
            >
              <div style={{ fontSize: 26, fontWeight: 600 }}>{r.when}</div>
              <div style={{ fontFamily: fonts.mono, fontSize: 23, color: c.text }}>
                <span style={{ color: c.build }}>❯ </span>
                {r.type}
              </div>
              <div style={{ justifySelf: "end" }}>
                <Chip color={skillColor(r.skill)} style={{ fontSize: 20 }}>
                  {r.skill}
                </Chip>
              </div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const READ = [
  { cue: "a1", q: "Did the right skill load?", look: "⏺ Skill(…) — the rules it's following", col: c.text },
  { cue: "a2", q: "Are its questions really yours to answer?", look: "not facts the repo already answers", col: c.decide },
  { cue: "a3", q: "Does every slice end in a check that could fail?", look: "“done when …” you could run", col: c.decide },
  { cue: "a4", q: "Done — by what evidence?", look: "checks ran · revision · not checked", col: c.build },
  { cue: "a5", q: "Bug: reproduced first? causes rejected?", look: "the ‘Causes tested’ table", col: c.fix },
  { cue: "a6", q: "Review: trigger, wrong outcome, location?", look: "and the ‘Not covered’ list", col: c.prove },
  { cue: "a7", q: "Docs changed in the same diff?", look: "plan status · wiki · decision records", col: c.record },
];

export const S91Read: React.FC = () => (
  <Scene id="s91-read">
    <S91Body />
  </Scene>
);

const S91Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "100px 110px" }}>
      <ChapterTag chapter="Cheat sheet" />
      <H1 style={{ fontSize: 64, marginTop: 20, ...rise(inn(4, 16)) }}>Reading what comes back</H1>
      <div style={{ marginTop: 40, display: "grid", gridTemplateColumns: "1fr 1fr", gap: "22px 40px" }}>
        {READ.map((r, i) => {
          const at = cue(r.cue, 3 + i * 4);
          return (
            <div
              key={r.cue}
              style={{
                padding: "22px 26px",
                borderRadius: 14,
                background: c.panel,
                border: `1px solid ${c.line}`,
                borderLeft: `5px solid ${r.col}`,
                opacity: frame >= at ? 1 : 0,
                ...rise(inn(at, 14)),
                gridColumn: i === READ.length - 1 ? "1 / span 2" : undefined,
              }}
            >
              <div style={{ fontSize: 32, fontWeight: 600 }}>{r.q}</div>
              <div style={{ fontFamily: fonts.mono, fontSize: 22, color: c.dim, marginTop: 8 }}>{r.look}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const MISTAKES = [
  { cue: "m1", bad: "Jumping to build", why: "The agent makes the decision for you — silently.", fix: "Decide first: shape-change" },
  { cue: "m2", bad: "“Fix the race condition in X”", why: "Your guess anchors the investigation.", fix: "Describe the symptom: “… Why?”" },
  { cue: "m3", bad: "One endless session", why: "Decisions vanish with the context.", fix: "Plans and decisions in files" },
  { cue: "m4", bad: "Accepting “done”", why: "A claim isn't evidence.", fix: "A check passed, at this revision" },
];

export const S92Mistakes: React.FC = () => (
  <Scene id="s92-mistakes">
    <S92Body />
  </Scene>
);

const S92Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  return (
    <AbsoluteFill style={{ padding: "100px 110px" }}>
      <ChapterTag chapter="Cheat sheet" />
      <H1 style={{ fontSize: 64, marginTop: 20, ...rise(inn(4, 16)) }}>Four common mistakes</H1>
      <div style={{ marginTop: 60, display: "flex", flexDirection: "column", gap: 30 }}>
        {MISTAKES.map((m, i) => {
          const at = cue(m.cue, 2 + i * 5);
          return (
            <div key={m.cue} style={{ display: "grid", gridTemplateColumns: "600px 1fr 560px", gap: 30, alignItems: "center", padding: "26px 30px", borderRadius: 16, background: c.panel, border: `1px solid ${c.line}`, opacity: frame >= at ? 1 : 0, ...rise(inn(at, 14)) }}>
              <div style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 44, color: c.fix, textDecoration: frame >= at + 40 ? "line-through" : "none", textDecorationThickness: 3 }}>
                {m.bad}
              </div>
              <div style={{ fontSize: 30, color: c.dim }}>{m.why}</div>
              <div style={{ fontSize: 30, color: c.build, opacity: inn(at + 40, 12), fontWeight: 600 }}>→ {m.fix}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

export const S93Close: React.FC = () => (
  <Scene id="s93-close">
    <S93Body />
  </Scene>
);

const S93Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const report = cue("report", 6);
  const end = cue("end", 13);
  const words = [
    { t: "Decide before you build.", col: c.decide },
    { t: "Write it down.", col: c.record },
    { t: "Prove it works.", col: c.prove },
  ];
  return (
    <AbsoluteFill style={{ padding: "120px 110px" }}>
      <div style={{ opacity: 1 - inn(end, 16) * 0.85 }}>
        <div style={{ fontFamily: fonts.mono, fontSize: 22, color: c.faint, letterSpacing: 1.5, ...rise(inn(4, 14)) }}>IN EACH PRODUCT REPOSITORY</div>
        <div style={{ marginTop: 18, padding: "24px 30px", borderRadius: 14, background: c.panel, border: `1px solid ${c.line}`, fontFamily: fonts.mono, fontSize: 30, ...rise(inn(8, 14)) }}>
          <span style={{ color: c.build }}>$ </span>npx skills add capableguptadotcom/skills --copy --agent claude-code codex -y
          <div style={{ fontSize: 22, color: c.dim, marginTop: 10 }}># then commit .claude/skills, .agents/skills and skills-lock.json</div>
        </div>
        <div style={{ marginTop: 30, fontSize: 30, color: c.dim, opacity: frame >= report ? 1 : 0, ...rise(inn(report, 14)) }}>
          A skill did the wrong thing? Tell the maintainers <span style={{ color: c.text }}>what you asked, what it did, and what should have happened.</span>
        </div>
      </div>
      <div style={{ position: "absolute", left: 110, top: 560, display: "flex", flexDirection: "column", gap: 10 }}>
        {words.map((w, i) => (
          <div key={i} style={{ fontFamily: fonts.display, fontWeight: 700, fontSize: 96, lineHeight: 1.05, color: w.col, opacity: frame >= end + i * 14 ? 1 : 0, ...rise(inn(end + i * 14, 16)) }}>
            {w.t}
          </div>
        ))}
      </div>
    </AbsoluteFill>
  );
};
