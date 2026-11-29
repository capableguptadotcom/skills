import React from "react";
import { AbsoluteFill, Img, useCurrentFrame } from "remotion";
import { c, fonts } from "../kit/theme";
import { asset, rise, useCue, useIn } from "../kit/timing";
import { Chip, Scene } from "../kit/Scene";
import { Terminal } from "../kit/Terminal";
import { DocCard, LookFor } from "../kit/Panels";
import { Caveat, ChapterCard, meta, StepLayout } from "../kit/Step";

const CH = "Documented codebase";
const REPO = "screen-ai  (clone · 0f9aa87 + docs)";

export const C2Intro: React.FC = () => (
  <Scene id="c2-01">
    <C2IntroBody />
  </Scene>
);
const C2IntroBody: React.FC = () => {
  const cue = useCue();
  return (
    <AbsoluteFill>
      <ChapterCard
        n={3}
        title="One feature in a documented codebase"
        sub="“Show an ‘Edited’ label on each saved answer the respondent has corrected.”"
        color={c.prove}
        facts={[
          { k: "product", v: "Screen-AI · TypeScript API + Next.js", at: cue("app", 4.5) },
          { k: "glossary", v: "GLOSSARY.md", at: cue("app", 4.5) + 10 },
          { k: "module map", v: "docs/module-map.md", at: cue("app", 4.5) + 20 },
          { k: "decisions", v: "11 ADRs", at: cue("app", 4.5) + 30 },
        ]}
      />
      <div style={{ position: "absolute", left: 110, right: 110, bottom: 130 }}>
        <Caveat at={cue("catch", 16.5)} title="Found before we started" color={c.decide}>
          The glossary, module map and ADRs were <b>never committed</b>; they lived in one working copy. Docs that aren't in git don't exist for the team, or for the agent. We copied them into the test clone.
        </Caveat>
      </div>
    </AbsoluteFill>
  );
};

export const C2Why: React.FC = () => (
  <Scene id="c2-02">
    <C2WhyBody />
  </Scene>
);
const C2WhyBody: React.FC = () => {
  const cue = useCue();
  const adr = cue("adr", 6.7);
  return (
    <StepLayout
      chapter={CH}
      step="a why question"
      color={c.record}
      active={["record"]}
      left={
        <Terminal
          title={REPO}
          width={1060}
          height={720}
          prompt="Why does a screening allow only one respondent?"
          typeAt={8}
          skill="project-wiki"
          skillAt={cue("skill", 5.2)}
          lines={[
            { text: "Read docs/adr/README.md · docs/adr/0007-one-respondent-per-screening.md · docs/module-map.md", tone: "tool", at: adr - 10 },
            { text: "It's a deliberate product decision, recorded in ADR 0007: Keep one respondent's account per screening.", tone: "head", at: adr, hl: adr + 14 },
            { text: "", at: cue("gap", 11.8) },
            { text: "The code doesn't fully enforce this yet: retries and new starts look the same.", tone: "q", at: cue("gap", 11.8) },
            { text: "", at: cue("unknown", 14.7) },
            { text: "The ADR gives the attribution reason but doesn't say who approved the decision or when, so that's unknown.", tone: "dim", at: cue("unknown", 14.7), hl: cue("unknown", 14.7) + 10 },
            { text: "I didn't change any files.", tone: "ok", at: cue("nofiles", 18.2) },
          ]}
          meta={meta({ min: 0.4, usd: 0.29, turns: 9 })}
          metaAt={cue("nofiles", 18.2) + 10}
        />
      }
      right={
        <LookFor
          at={adr + 20}
          width={620}
          color={c.record}
          items={[
            { text: "The reason comes from the decision record", at: adr + 20 },
            { text: "Where the code falls short of the rule", at: cue("gap", 11.8) + 10 },
            { text: "What the docs don't say → Unknown", at: cue("unknown", 14.7) + 10 },
            { text: "No files written", at: cue("nofiles", 18.2) },
          ]}
        />
      }
    />
  );
};

export const C2PlanAsk: React.FC = () => (
  <Scene id="c2-03">
    <C2PlanAskBody />
  </Scene>
);
const C2PlanAskBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const settled = cue("settled", 11);
  const asks = cue("asks", 22.7);
  const miss = cue("miss", 31.5);
  const S = [
    { t: "“Edited” means an accepted correction", src: "glossary: Correction, Current answer" },
    { t: "A rejected out-of-date edit doesn't count", src: "ADR 0010" },
    { t: "Draft changes before Send don't count", src: "glossary: Draft" },
    { t: "The browser gets a derived flag, not the history", src: "participant-projection.ts:62" },
    { t: "The label follows saved data, not a pending request", src: "module map" },
    { t: "Copy exists for four languages", src: "report-copy.ts" },
  ];
  const A = [
    { t: "Where should the label appear? PDF included or deferred?", flag: false },
    { t: "Label only, or show the earlier wording too?", flag: true },
    { t: "Who writes the Hindi, Telugu and Arabic text?", flag: false },
  ];
  return (
    <AbsoluteFill>
      <StepLayout
        chapter={CH}
        step="plan — read first, then ask"
        color={c.decide}
        active={["plan"]}
        left={
          <div style={{ width: 1760 }}>
            <div style={{ fontFamily: fonts.mono, fontSize: 24, padding: "14px 20px", borderRadius: 12, background: c.panel, border: `1px solid ${c.line}`, ...rise(inn(4, 12)) }}>
              <span style={{ color: c.build }}>❯ </span>Plan showing an 'Edited' label on each saved answer the respondent has corrected … <span style={{ color: c.decide }}>Read the glossary, the module map and the decision records first. Grill me only on what they don't answer.</span> Save the plan to docs/plans/edited-answer-label.md.
              <Chip color={c.decide} solid style={{ marginLeft: 16, fontSize: 18, opacity: inn(cue("skill", 8.7), 10) }}>
                shape-change
              </Chip>
            </div>
            <div style={{ display: "flex", gap: 30, marginTop: 26 }}>
              <div style={{ flex: 1.15, padding: "22px 26px", borderRadius: 16, background: c.panel, border: `1px solid ${c.line}`, opacity: frame >= settled ? 1 : 0.1 }}>
                <div style={{ fontFamily: fonts.mono, fontSize: 21, color: c.record, letterSpacing: 1 }}>SETTLED BY THE DOCS — NOT ASKED</div>
                {S.map((x, i) => (
                  <div key={i} style={{ display: "flex", justifyContent: "space-between", gap: 16, marginTop: 14, fontSize: 25, ...rise(inn(settled + i * 12, 10), 8), opacity: frame >= settled + i * 12 ? 1 : 0 }}>
                    <span>{x.t}</span>
                    <span style={{ fontFamily: fonts.mono, fontSize: 18, color: c.record, whiteSpace: "nowrap" }}>{x.src}</span>
                  </div>
                ))}
              </div>
              <div style={{ flex: 0.85, padding: "22px 26px", borderRadius: 16, background: c.panel, border: `1px solid ${c.decide}55`, opacity: frame >= asks ? 1 : 0.1 }}>
                <div style={{ fontFamily: fonts.mono, fontSize: 21, color: c.decide, letterSpacing: 1 }}>ASKED — YOURS TO DECIDE</div>
                {A.map((x, i) => (
                  <div
                    key={i}
                    style={{
                      marginTop: 16,
                      fontSize: 26,
                      lineHeight: 1.3,
                      ...rise(inn(asks + i * 14, 10), 8),
                      opacity: frame >= asks + i * 14 ? (x.flag && frame >= miss ? 0.55 : 1) : 0,
                      textDecoration: x.flag && frame >= miss ? "line-through" : "none",
                    }}
                  >
                    {i + 1}. {x.t}
                  </div>
                ))}
                {frame >= miss ? (
                  <div style={{ marginTop: 16, fontFamily: fonts.mono, fontSize: 19, color: c.fix, ...rise(inn(miss, 10), 6) }}>
                    small miss: #2 mostly repeats the request
                  </div>
                ) : null}
              </div>
            </div>
            <div style={{ marginTop: 16, fontFamily: fonts.mono, fontSize: 19, color: c.faint, opacity: inn(asks + 40, 12) }}>
              Read: GLOSSARY.md · docs/module-map.md · docs/adr/README.md · ADR 0010 — 1.6 min · $1.25 · 2 turns — real run
            </div>
          </div>
        }
      />
    </AbsoluteFill>
  );
};

export const C2PlanDoc: React.FC = () => (
  <Scene id="c2-04">
    <C2PlanDocBody />
  </Scene>
);
const C2PlanDocBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const adr = cue("adr", 6.7);
  const out = cue("out", 9.7);
  return (
    <StepLayout
      chapter={CH}
      step="a plan that cites its sources"
      color={c.decide}
      active={["plan"]}
      left={
        <DocCard
          path="docs/plans/edited-answer-label.md"
          width={1060}
          height={700}
          fontSize={23}
          accent={c.decide}
          style={{ ...rise(inn(4, 14)) }}
          lines={[
            { text: "## Decisions", tone: "h2" },
            { text: "Decision · Choice · Source or reason", tone: "dim" },
            { text: "Stale correction (conflict) — The target answer is not marked as edited.", at: adr - 10 },
            { text: "    ↳ ADR 0010: the competing edit is not an accepted replacement.", tone: "q", at: adr, hl: adr + 10 },
            { text: "What the browser receives — A derived edited: true flag. It never receives the corrections history.", at: adr + 20 },
            { text: "    ↳ Label only (user decision). Also keeps earlier wording off shared devices.", tone: "q", at: adr + 30 },
            { text: "" },
            { text: "Deliberately left out: the PDF and report, earlier-wording disclosure, edit counts or timestamps, and any change to correction-conflict handling (ADR 0010 gap).", at: out, hl: out + 14 },
          ]}
        />
      }
      right={
        <LookFor
          at={adr + 20}
          width={620}
          color={c.decide}
          items={[
            { text: "Every decision names its source", at: adr + 20 },
            { text: "What's left out is written down", at: out + 20 },
            { text: "Review against intent without re-interviewing anyone", at: cue("why", 16.5) },
          ]}
        />
      }
    />
  );
};

export const C2Slice1: React.FC = () => (
  <Scene id="c2-05">
    <C2Slice1Body />
  </Scene>
);
const C2Slice1Body: React.FC = () => {
  const cue = useCue();
  const base = cue("base", 6.7);
  const recipe = cue("recipe", 14.2);
  return (
    <StepLayout
      chapter={CH}
      step="slice 1 — backend flag"
      color={c.build}
      active={["build"]}
      left={
        <Terminal
          title={REPO}
          width={1060}
          height={720}
          fontSize={22}
          prompt="Build slice 1 of docs/plans/edited-answer-label.md. Prove it, mark it done, stop."
          typeAt={-40}
          skill="develop"
          skillAt={4}
          lines={[
            { text: "Red as expected (fails at `edited === true`). Now the implementation.", tone: "bad", at: cue("red", 2.3) },
            { text: "Green. Now the full backend suite, since other tests compare projection output exactly.", tone: "ok", at: cue("green", 5.6) },
            { text: "", at: base },
            { text: "Both fail identically on the base revision, so they predate this change.", tone: "head", at: base + 12, hl: base + 24 },
            { text: "", at: recipe },
            { text: "One difference from the plan: I meant the stale-correction test to send the answer's previous version number. That doesn't work, because a first answer starts at version 1 and its version only changes when it's corrected.", tone: "q", at: recipe, hl: recipe + 30 },
          ]}
          meta={meta({ min: 8.0, usd: 0.83, turns: 27 })}
          metaAt={recipe + 30}
        />
      }
      right={
        <LookFor
          at={cue("red", 2.3) + 10}
          width={620}
          color={c.build}
          items={[
            { text: "Red first, then green", at: cue("red", 2.3) + 10 },
            { text: "A red suite isn't about your change until you compare with the base", at: base + 30 },
            { text: "Plan wrong? Fix the check, record the change in the plan", at: recipe + 40 },
          ]}
        />
      }
    />
  );
};

export const C2Slice2: React.FC = () => (
  <Scene id="c2-06">
    <C2Slice2Body />
  </Scene>
);
const C2Slice2Body: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const shot = cue("shot", 4.9);
  const notrun = cue("notrun", 6.7);
  return (
    <StepLayout
      chapter={CH}
      step="slice 2 — on screen"
      color={c.build}
      active={["build"]}
      leftWidth={1000}
      left={
        <div style={{ position: "relative", width: 1000, borderRadius: 16, overflow: "hidden", border: `1px solid ${c.line}`, boxShadow: "0 30px 80px rgba(0,0,0,.45)", ...rise(inn(shot - 40, 18)) }}>
          <Img src={asset("shots/screenai-edited.png")} style={{ width: "100%", display: "block" }} />
          <div
            style={{
              position: "absolute",
              left: (396 / 1280) * 1000 - 10,
              top: (212 / 720) * 562 - 8,
              width: 70,
              height: 34,
              borderRadius: 8,
              border: `3px solid ${c.decide}`,
              opacity: frame >= shot ? inn(shot, 10) : 0,
              scale: `${1 + 0.4 * (1 - inn(shot, 14))}`,
            }}
          />
          <div style={{ fontFamily: fonts.mono, fontSize: 19, color: c.dim, background: c.panel2, padding: "8px 14px" }}>
            real screenshot from the run · test fixture data
          </div>
        </div>
      }
      right={
        <>
          <Terminal
            title={REPO}
            width={680}
            height={470}
            fontSize={19}
            prompt="Build slice 2 of docs/plans/edited-answer-label.md. Prove it, mark it done, stop."
            typeAt={-60}
            skill="develop"
            skillAt={-10}
            lines={[
              { text: "Fails exactly where expected … label missing after the save. Now the rendering.", tone: "bad", at: 10 },
              { text: "Passes. Now checking the hands-free test fails without the render change.", tone: "ok", at: 30 },
              { text: "Not run: tests/assessment-conversational/lifecycle.spec.ts — needs SCREENING_CI_MANIFEST and E2E_MAIL_SINK, which aren't set here.", tone: "q", at: notrun, hl: notrun + 10 },
            ]}
            meta={meta({ min: 8.3, usd: 1.09, turns: 28 })}
            metaAt={notrun + 20}
          />
          <LookFor
            at={notrun + 30}
            width={680}
            color={c.prove}
            items={[{ text: "A mocked browser test proves the screen, not the whole path — and it says so", at: notrun + 30 }]}
          />
        </>
      }
    />
  );
};

export const C2Review: React.FC = () => (
  <Scene id="c2-07">
    <C2ReviewBody />
  </Scene>
);
const C2ReviewBody: React.FC = () => {
  const cue = useCue();
  const frame = useCurrentFrame();
  const paths = cue("paths", 4.9);
  const p3 = cue("p3", 18.2);
  const fix = cue("fix", 25.1);
  const showFix = frame >= fix;
  return (
    <StepLayout
      chapter={CH}
      step="review vs plan, glossary, ADRs"
      color={c.prove}
      active={["review"]}
      left={
        showFix ? (
          <Terminal
            key="fix"
            title={REPO}
            width={1060}
            height={720}
            fontSize={22}
            resumed
            prompt="Fix the P3 finding."
            typeAt={fix}
            cps={1}
            skill="develop"
            skillAt={fix + 20}
            lines={[
              { text: "Now rewriting the pending step so it checks the actual pending state, plus a saved-but-unflagged state that would catch a client-inferred label.", tone: "dim", at: fix + 30 },
              { text: "To confirm it can fail, I temporarily made the app show the label whenever an answer's version is above 1. The test then failed at step 2 (assessment-session.spec.ts:801), as intended. I restored the app code afterwards and confirmed it is unchanged.", at: fix + 50, hl: fix + 80 },
            ]}
            meta={meta({ min: 2.4, usd: 1.26, turns: 10 })}
            metaAt={fix + 80}
          />
        ) : (
          <Terminal
            key="rev"
            title={REPO}
            width={1060}
            height={720}
            fontSize={22}
            prompt="Review this branch against docs/plans/edited-answer-label.md, the glossary and the decision records. The base is 55a26d5 (Install skills pack)."
            typeAt={-80}
            skill="review-change"
            skillAt={6}
            lines={[
              { text: "Stale correction (ADR 0010): the stale edit is saved as a separate `update` entry with an empty `corrections` list, so neither that entry nor the original answer gets the label.", at: paths + 10, hl: paths + 30 },
              { text: "", at: cue("open", 14) },
              { text: "The branch doesn't finish the plan yet. Slice 3 is still open.", tone: "q", at: cue("open", 14) },
              { text: "", at: p3 },
              { text: "One test is weaker than its name (P3, minor). The \"label absent while pending\" step always passes for an unrelated reason.", tone: "bad", at: p3, hl: p3 + 14 },
            ]}
            meta={meta({ min: 7.7, usd: 0.9, turns: 22 })}
            metaAt={p3 + 20}
          />
        )
      }
      right={
        <LookFor
          at={paths + 30}
          width={620}
          color={c.prove}
          items={[
            { text: "Checks the glossary meaning, not just the code", at: paths + 30 },
            { text: "Unfinished plan work ≠ a bug", at: cue("open", 14) + 10 },
            { text: "A test that can't fail is a finding", at: p3 + 20 },
            { text: "Fix: prove the new test fails on wrong code", at: fix + 80 },
          ]}
        />
      }
    />
  );
};

export const C2Diagnose: React.FC = () => (
  <Scene id="c2-08">
    <C2DiagnoseBody />
  </Scene>
);
const C2DiagnoseBody: React.FC = () => {
  const cue = useCue();
  const tries = cue("tries", 6.5);
  const honest = cue("honest", 15.2);
  const confirm = cue("confirm", 18.9);
  return (
    <StepLayout
      chapter={CH}
      step="flaky parallel run"
      color={c.fix}
      active={["diagnose"]}
      left={
        <Terminal
          title={REPO}
          width={1060}
          height={720}
          fontSize={21}
          cps={3}
          prompt="In frontend, npx playwright test tests/assessment-session.spec.ts tests/live-product.spec.ts fails with many fast failures across unrelated tests after slice 2, but passes with --workers=1. Why?"
          typeAt={6}
          skill="diagnose"
          skillAt={cue("prompt", 4.6) + 10}
          lines={[
            { text: "| Run                          | Server on :3000         | Result               |", tone: "dim", at: tries },
            { text: "| Warm compile cache           | Started by Playwright   | 77 passed (1.7m)     |", tone: "ok", at: tries + 10 },
            { text: "| Cold compile cache           | Started by Playwright   | 77 passed (1.8m)     |", tone: "ok", at: tries + 20 },
            { text: "| Warm cache                   | A next dev I started    | 77 passed (2.4m)     |", tone: "ok", at: tries + 30 },
            { text: "", at: honest },
            { text: "I couldn't reproduce this, so I can't tell you the cause yet.", tone: "head", at: honest, hl: honest + 10 },
            { text: "", at: confirm },
            { text: "What would confirm or reject it: the failure messages. If they're ERR_CONNECTION_REFUSED … at the first page.goto, it's the server. If they're assertion or locator failures, this explanation is wrong.", tone: "q", at: confirm },
          ]}
          meta={meta({ min: 7.6, usd: 0.83, turns: 21 })}
          metaAt={confirm + 20}
        />
      }
      right={
        <LookFor
          at={tries + 40}
          width={620}
          color={c.fix}
          items={[
            { text: "Checks chosen to tell causes apart", at: tries + 40 },
            { text: "“Couldn't reproduce” stated plainly", at: honest + 10 },
            { text: "Best guess labelled unconfirmed, with the evidence that would settle it", at: confirm + 10 },
          ]}
        />
      }
    />
  );
};

export const C2Docs: React.FC = () => (
  <Scene id="c2-09">
    <C2DocsBody />
  </Scene>
);
const C2DocsBody: React.FC = () => {
  const cue = useCue();
  const one = cue("one", 4.8);
  const simplify = cue("simplify", 21.8);
  const frame = useCurrentFrame();
  return (
    <StepLayout
      chapter={CH}
      step="docs in the same diff"
      color={c.record}
      active={["record", "commit", "simplify"]}
      left={
        frame >= simplify ? (
          <Terminal
            key="s"
            title={REPO}
            width={1060}
            height={720}
            prompt="Simplify the code this branch added without changing behavior. The base is 55a26d5 (Install skills pack)."
            typeAt={simplify - 20}
            cps={4}
            skill="simplify-code"
            skillAt={simplify + 10}
            lines={[
              { text: "I found little to simplify. The production code this branch added was already short and written the way the rest of each file is, so I changed one test file and left all app code alone.", at: simplify + 20, hl: simplify + 40 },
              { text: "The Array.isArray check stays because the stored session data has no type guarantees.", tone: "dim", at: simplify + 40 },
            ]}
            meta={meta({ min: 0.8, usd: 0.4, turns: 9 })}
            metaAt={simplify + 50}
          />
        ) : (
          <Terminal
            key="w"
            title={REPO}
            width={1060}
            height={720}
            prompt="Update the docs this change made wrong, and nothing else."
            typeAt={8}
            skill="project-wiki"
            skillAt={one - 20}
            lines={[
              { text: "Read: plan · features/conversation.md · module-map · DESIGN.md · GLOSSARY.md · features/voice.md · statecharts.md · features/reports-and-access.md", tone: "tool", at: one - 10 },
              { text: "I changed one doc, docs/plans/edited-answer-label.md. The other docs that mention this area stayed accurate after the change.", tone: "head", at: one, hl: one + 10 },
              { text: "The report page says responses are filtered to allowed fields, and that is still true, since `edited` is worked out from existing data rather than stored.", tone: "dim", at: one + 30 },
            ]}
            meta={meta({ min: 1.6, usd: 0.74, turns: 16 })}
            metaAt={one + 40}
          />
        )
      }
      right={
        <Caveat at={cue("discuss", 10.4)} title="Worth discussing" color={c.decide}>
          <span style={{ fontFamily: fonts.mono, fontSize: 24 }}>docs/features/conversation.md</span> still doesn't mention the label. Nothing became false, so the request was met. Describing new behavior is a separate ask.
        </Caveat>
      }
    />
  );
};
