import React from "react";
import { useCurrentFrame } from "remotion";
import { c, fonts } from "../kit/theme";
import { rise, useCue, useIn } from "../kit/timing";
import { Scene } from "../kit/Scene";
import { stagger, Terminal } from "../kit/Terminal";
import { DocCard, LookFor, Stat } from "../kit/Panels";
import { Caveat, ChapterCard, meta, StepLayout } from "../kit/Step";

const CH = "Inherited codebase";
const REPO = "payment_service  (feature/change-db · d640704)";

export const C3Intro: React.FC = () => (
  <Scene id="c3-01">
    <C3IntroBody />
  </Scene>
);
const C3IntroBody: React.FC = () => {
  const cue = useCue();
  return (
    <ChapterCard
      n={2}
      title="You inherit a codebase with progress and few docs"
      sub="Recover what the system does before you change it."
      color={c.record}
      facts={[
        { k: "repo", v: "payment_service · FastAPI", at: cue("repo", 5) },
        { k: "gateways", v: "Stripe + Razorpay", at: cue("repo", 5) + 10 },
        { k: "size", v: "~2,000 lines · 18 files", at: cue("repo", 5) + 20 },
        { k: "tests", v: "none", at: cue("docs", 11) },
        { k: "docs", v: "README contradicts itself", at: cue("docs", 11) + 14 },
        { k: "AGENTS.md", v: "lists files that don't exist", at: cue("docs", 11) + 28 },
      ]}
    />
  );
};

export const C3Recover: React.FC = () => (
  <Scene id="c3-02">
    <C3RecoverBody />
  </Scene>
);
const C3RecoverBody: React.FC = () => {
  const cue = useCue();
  const out = cue("out", 6);
  return (
    <StepLayout
      chapter={CH}
      step="recover the system"
      color={c.record}
      active={["record"]}
      leftWidth={1000}
      left={
        <Terminal
          title={REPO}
          width={1000}
          height={720}
          prompt="Create a project wiki for this repo. Label everything as Observed from code, not accepted. Note the revision. List the rules nobody enforces as gaps."
          typeAt={8}
          skill="project-wiki"
          skillAt={cue("skill", 4.6)}
          lines={[
            ...stagger(
              [
                { text: "Wrote docs/wiki/: README · architecture · domain · invariants · verification · designs/payment-lifecycle", tone: "dim" },
                { text: "" },
                { text: "> Status: Observed from code, not accepted.", tone: "head", hl: cue("l1", 16) },
                { text: "> Revision read: d640704, clean working tree.", hl: cue("l1", 16) + 8 },
                { text: "" },
                { text: "> Owner. No source names an owner for any rule, so the owner of each is Unknown.", hl: cue("l2", 20) },
                { text: "" },
                { text: "Not tested: I only read the code. The repo has no tests at all … So the \"Proof\" for every rule is none.", hl: cue("l3", 23.7) },
              ],
              out,
              6,
            ),
          ]}
          meta={meta({ min: 3.9, usd: 1.26, turns: 32 })}
          metaAt={out + 30}
        />
      }
      right={
        <>
          <div style={{ display: "flex", gap: 50, padding: "6px 4px" }}>
            <Stat label="pages" value="6" at={out + 10} color={c.record} />
            <Stat label="rules enforced" value="11" at={out + 30} color={c.build} />
            <Stat label="gaps" value="16" at={out + 50} color={c.fix} />
          </div>
          <DocCard
            path="docs/wiki/invariants.md"
            width={660}
            height={300}
            fontSize={21}
            accent={c.fix}
            badge="gaps"
            style={{ opacity: useIn()(out + 60, 14) }}
            lines={[
              { text: "G-1  Stripe for USD, Razorpay for INR", tone: "h2" },
              { text: "Code: either endpoint accepts any 3-letter currency.", tone: "dim" },
              { text: "G-7  Schema managed with Alembic migrations", tone: "h2" },
              { text: "Code: db/migrate.py and any Alembic config do not exist.", tone: "dim" },
            ]}
          />
          <LookFor
            at={cue("look", 14)}
            width={660}
            title="What it refuses to invent"
            color={c.record}
            items={[
              { text: "Status and revision on every page", at: cue("l1", 16) },
              { text: "Owner: Unknown — not guessed", at: cue("l2", 20) },
              { text: "Proof: none — it ran nothing, and says so", at: cue("l3", 23.7) },
            ]}
          />
        </>
      }
    />
  );
};

export const C3Grill: React.FC = () => (
  <Scene id="c3-03">
    <C3GrillBody />
  </Scene>
);
const C3GrillBody: React.FC = () => {
  const cue = useCue();
  const q = cue("q", 3.4);
  const a = cue("a", 10.7);
  const record = cue("record", 12.2);
  const table = cue("table", 14.8);
  const frame = useCurrentFrame();
  const inn = useIn();
  const showRecord = frame >= record;
  return (
    <StepLayout
      chapter={CH}
      step="decide the gaps"
      color={c.decide}
      active={["shape", "record"]}
      leftWidth={1000}
      left={
        showRecord ? (
          <Terminal
            key="rec"
            title={REPO}
            width={1000}
            height={720}
            resumed
            prompt="Let's stop the grilling here. Record my three answers so they last, as accepted decision records or as planned fixes, whichever fits each one."
            typeAt={record}
            cps={2.2}
            lines={stagger(
              [
                { text: "Alembic for all schema changes from now on", tone: "head" },
                { text: "  → Decision record 0001, accepted, plus fix F-3", tone: "ok" },
                { text: "  It's a new choice that's hard to reverse and changes how future work is done.", tone: "dim" },
                { text: "Reject a JWT with no exp", tone: "head" },
                { text: "  → Decision record 0002, accepted, plus fix F-2", tone: "ok" },
                { text: "  A new security rule that could cut off callers if the auth service leaves out exp.", tone: "dim" },
                { text: "Stripe takes USD only, Razorpay INR only", tone: "head" },
                { text: "  → Fix F-1 only", tone: "ok" },
                { text: "  AGENTS.md and the README already stated this rule. You confirmed it.", tone: "dim" },
                { text: "" },
                { text: "0002: [The engineer] stated no reason of their own, so the reason is otherwise Unknown.", hl: cue("unknown", 20.5) },
              ],
              table,
              7,
            )}
            meta={meta({ min: 1.3, usd: 1.04, extra: "same session as the questions" })}
            metaAt={table + 60}
          />
        ) : (
          <Terminal
            key="q"
            title={REPO}
            width={1000}
            height={720}
            prompt="Grill me on the gaps and open questions in the wiki, one at a time."
            typeAt={8}
            skill="project-wiki"
            skillAt={q - 20}
            lines={[
              ...stagger(
                [
                  { text: "There are 7 open questions and 16 gaps. I'll ask about them one at a time, most important first.", tone: "dim" },
                  { text: "" },
                  { text: "Q1: Is \"Stripe for USD, Razorpay for INR\" a rule the service must enforce?", tone: "q" },
                  { text: " (a) It's a business rule. A request with the wrong currency should be rejected, and the code is wrong." },
                  { text: " (b) It's only how things usually go. AGENTS.md and the README overstate it." },
                ],
                q,
                10,
              ),
              { text: "", at: a },
              { text: "❯ (a). It's a business rule: reject a currency the gateway isn't for.", tone: "ok", at: a },
              { text: "  G-1 now says you confirmed it on 2026-11-29. I haven't changed any code.", tone: "dim", at: a + 14 },
            ]}
          />
        )
      }
      right={
        <>
          <LookFor
            at={q + 30}
            width={660}
            color={c.decide}
            items={[
              { text: "One question at a time, with the options written out", at: q + 30 },
              { text: "Choices only you can make, not facts it can read", at: a },
              { text: "Each answer becomes a decision record or a planned fix, and it says why", at: table },
              { text: "No reason given → “Unknown”, not invented", at: cue("unknown", 20.5) },
            ]}
          />
          <Caveat at={cue("note", 24)} title="Not what we expected">
            We expected <span style={{ color: c.decide, fontFamily: fonts.mono }}>shape-change</span> to run this interview.{" "}
            <span style={{ color: c.record, fontFamily: fonts.mono }}>project-wiki</span> loaded instead, because the prompt named the wiki.
          </Caveat>
          {showRecord ? null : <div style={{ opacity: inn(0, 1) }} />}
        </>
      }
    />
  );
};

export const C3Diagnose: React.FC = () => (
  <Scene id="c3-04">
    <C3DiagnoseBody />
  </Scene>
);
const C3DiagnoseBody: React.FC = () => {
  const cue = useCue();
  const repro = cue("repro", 8.6);
  return (
    <StepLayout
      chapter={CH}
      step="a bug report"
      color={c.fix}
      active={["diagnose"]}
      leftWidth={1040}
      left={
        <Terminal
          title={REPO}
          width={1040}
          height={720}
          fontSize={22}
          prompt="Support says a customer got two refunds of 800 rupees on a 1,000 rupee Razorpay payment, so 1,600 went back. Why?"
          typeAt={10}
          skill="diagnose"
          skillAt={cue("skill", 7.5)}
          lines={[
            { text: "Found the refund path; now running a quick local reproduction with the Razorpay client mocked out.", tone: "dim", at: repro },
            { text: "$ DATABASE_URL=sqlite:// SECRET_KEY=x … uv run python <scratch>/repro.py", tone: "tool", at: repro + 18 },
            { text: "refunds sent to Razorpay (paise): [80000, 80000] total: 160000 payment: 100000", tone: "bad", at: repro + 34, hl: repro + 50 },
            { text: "", at: cue("where", 16.5) },
            { text: "Where it happens: services/payment.py:324 compares the new refund's amount with payment.amount and nothing else. It doesn't look at payment.refunds.", at: cue("where", 16.5), hl: cue("where", 16.5) + 20 },
            { text: "", at: cue("unsure", 23) },
            { text: "Not yet confirmed: I haven't seen this customer's records. Razorpay normally rejects a refund larger than what's left — check whether both hit the same payment ID.", tone: "q", at: cue("unsure", 23) },
          ]}
          meta={meta({ min: 1.0, usd: 0.38, turns: 12 })}
          metaAt={cue("unsure", 23) + 20}
        />
      }
      right={
        <>
          <LookFor
            at={cue("prompt", 2.1)}
            width={640}
            color={c.fix}
            items={[
              { text: "The prompt is a symptom + “Why?”, no guessed cause", at: cue("prompt", 2.1) },
              { text: "Reproduced before explaining", at: repro + 40 },
              { text: "A file and line, not a theory", at: cue("where", 16.5) },
              { text: "Says what it hasn't confirmed", at: cue("unsure", 23) },
            ]}
          />
          <Caveat at={cue("gap", 25.6)} title="Thinner than the skill asks">
            No table of competing causes, each with a check that could reject it. Fine for an obvious bug; ask for it on a hard one.
          </Caveat>
        </>
      }
    />
  );
};

export const C3Fix: React.FC = () => (
  <Scene id="c3-05">
    <C3FixBody />
  </Scene>
);
const C3FixBody: React.FC = () => {
  const cue = useCue();
  const inn = useIn();
  const frame = useCurrentFrame();
  const but = cue("but", 9.8);
  const api = cue("api", 11.1);
  const choice = cue("choice", 16.1);
  return (
    <StepLayout
      chapter={CH}
      step="“Fix it.”"
      color={c.build}
      active={["build", "diagnose"]}
      leftWidth={frame >= but ? 820 : 1040}
      left={
        <Terminal
          title={REPO}
          width={frame >= but ? 820 : 1040}
          height={720}
          resumed
          prompt="Fix it."
          typeAt={6}
          cps={0.5}
          skill="develop"
          skillAt={cue("skill", 2.4)}
          fontSize={frame >= but ? 22 : 25}
          lines={[
            { text: "Writing the regression test first.", tone: "dim", at: cue("red", 3.3) },
            { text: "$ uv run --with httpx python -m pytest tests/test_refunds.py -q", tone: "tool", at: cue("red", 3.3) + 16 },
            { text: "5 failed, 1 passed, 3 warnings in 6.98s", tone: "bad", at: cue("red", 3.3) + 40 },
            { text: "Five tests fail against the current code for the expected reasons. Now the fix.", tone: "dim", at: cue("red", 3.3) + 56 },
            { text: "$ uv run --with httpx python -m pytest tests/test_refunds.py -q", tone: "tool", at: cue("green", 8) },
            { text: "6 passed, 3 warnings in 5.01s", tone: "ok", at: cue("green", 8) + 16 },
            { text: "", at: choice },
            { text: "Refunds with no amount now refund what's left. I chose this, so check it's what you want.", tone: "q", at: choice, hl: choice + 10 },
          ]}
          meta={meta({ min: 2.9, usd: 1.05, turns: 26 })}
          metaAt={cue("green", 8) + 30}
        />
      }
      right={
        frame >= but ? (
          <>
            <DocCard
              path="app/api/v1/payments.py — create_refund"
              width={820}
              height={300}
              fontSize={21}
              accent={c.fix}
              badge="breaking"
              style={{ ...rise(inn(but, 14)) }}
              lines={[
                { text: "    current_user: User = Depends(get_current_user),", tone: "code" },
                { text: "+   idempotency_key: str = Depends(idempotency_key_dependency),", tone: "add", at: api, hl: api + 8 },
                { text: "):", tone: "code" },
                { text: "    Create a refund for a specific payment.", tone: "code" },
                { text: "+   Requires an Idempotency-Key header so a retried request", tone: "add", at: api + 10 },
                { text: "+   cannot refund twice.", tone: "add", at: api + 10 },
              ]}
            />
            <LookFor
              at={cue("lesson", 21)}
              width={820}
              title="The lesson"
              color={c.decide}
              items={[
                { text: "“Fix it.” hands over every decision you didn't make", at: cue("lesson", 21) },
                { text: "The open refund question got settled in code — no decision record", at: cue("lesson", 21) + 60 },
                { text: "Ask for the smallest fix; check before API changes; read the diff", at: cue("lesson", 21) + 160 },
              ]}
            />
          </>
        ) : null
      }
    />
  );
};

export const C3Plan: React.FC = () => (
  <Scene id="c3-06">
    <C3PlanBody />
  </Scene>
);
const C3PlanBody: React.FC = () => {
  const cue = useCue();
  const carry = cue("carry", 5);
  const asks = cue("asks", 10.2);
  return (
    <StepLayout
      chapter={CH}
      step="plan the next change"
      color={c.decide}
      active={["plan"]}
      left={
        <Terminal
          title={REPO}
          width={1060}
          height={720}
          prompt="Plan rejecting a currency that doesn't match the gateway."
          typeAt={6}
          skill="shape-change"
          skillAt={cue("skill", 2)}
          lines={[
            { text: "Decisions", tone: "head", at: carry - 10 },
            { text: "Rule: Stripe accepts usd only and Razorpay accepts inr only. Any other currency is rejected.", at: carry },
            { text: "   Source: you confirmed it on 2026-11-29 (docs/wiki/plans.md F-1, G-1)", tone: "ok", at: carry + 12, hl: carry + 24 },
            { text: "", at: asks },
            { text: "Open questions", tone: "head", at: asks },
            { text: "HTTP status for a rejection. I recommend 422 … A bad currency length already returns 422.", tone: "q", at: asks + 8 },
            { text: "Should a rejected request use up the Idempotency-Key? I recommend no, so the client can fix the currency and retry with the same key.", tone: "q", at: asks + 22 },
            { text: "", at: cue("small", 14.6) },
            { text: "This is small enough to ship as one change, without splitting it into slices.", tone: "ok", at: cue("small", 14.6), hl: cue("small", 14.6) + 10 },
          ]}
          meta={meta({ min: 0.7, usd: 0.37, turns: 6 })}
          metaAt={cue("small", 14.6) + 20}
        />
      }
      right={
        <LookFor
          at={carry}
          width={620}
          color={c.decide}
          items={[
            { text: "Earlier decisions carried in, with source and date", at: carry + 12 },
            { text: "Asks only what's still open, with a recommendation", at: asks + 8 },
            { text: "No slices for a small change", at: cue("small", 14.6) },
          ]}
        />
      }
    />
  );
};
