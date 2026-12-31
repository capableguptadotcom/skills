# Everyday work with these skills

Start in your own words. The examples show which skill can help. If the agent misses one, [ask for it by name](#good-to-know).

**Status: draft.** We checked every prompt against the skill's instructions. We have not yet run these workflows from start to finish on a real project.

## Where are you?

| You're thinking | Go to |
| --- | --- |
| "I have a problem or an idea, but no plan" | [Start from an idea](#start-from-an-idea) |
| "I know how a screen should feel, but not how it should look" | [Design a UI](ui.md). This uses `design-with-me`. |
| "We've agreed what to do. Build it" | [Build one agreed piece](#build-one-agreed-piece) |
| "This is broken", "slow" or "fails sometimes" | [Fix something that's broken](#fix-something-thats-broken) |
| "It's finished. Is it safe to ship?" | [Check a change before it ships](#check-a-change-before-it-ships) |
| "How does this work, and why?" | [Understand a project](#understand-a-project) |
| "I have to stop, or give this to someone else" | [Stop, or pass the work on](#stop-or-pass-the-work-on) |

The examples follow a small online shop that wants to let customers cancel an order. Swap in your own.

## How to think about it

Work goes through four stages. Problems get cheaper to fix the earlier you catch them.

1. **Decide.** What are we making, and what are we leaving out?
2. **Build.** Make one small piece that works.
3. **Check.** Does it do what we agreed? What did it break?
4. **Write down.** What would the next person not be able to guess?

Three habits help at every stage:

- **Say where to stop.** "Find out why. Don't change anything yet" gets you an answer. "Fix it" gets you a change.
- **Do one piece at a time.** A small change is easier to check and easier to undo.
- **Ask how it knows.** "It works" is a claim. A test you can run is proof.

You can start at any stage and skip any step. A one-line fix needs none of this.

---

## Start from an idea

**When to use it.** You have a problem or an idea, and you'd have to guess some of the details. If everyone already agrees on the change, go to [Build one agreed piece](#build-one-agreed-piece).

**1. Talk it through.** This uses `plan-with-me`.

```text
Customers keep emailing us to cancel their orders. I'm not sure what we should build. Let's brainstorm.
```

You get three to five different directions, including one that needs little or no building. Then it asks one question to narrow them down.

| If you have | Say |
| --- | --- |
| An idea you want tested | "I want to add a Cancel button to the order page. Question me about it, one question at a time, before we build anything." |
| Something too big for one go | "I want to build an online shop for small bakeries. Break it into pieces, riskiest first. Don't plan any piece in detail yet." |
| A change everyone agrees on | "We've agreed that customers can cancel until we start packing. Write the plan. Don't change any code yet." |

**2. Look up what you're not sure of.** This uses `research`.

```text
Can our payment provider refund only part of a payment? Check its official docs and the version we use, and give me the links.
```

You get a short answer, how sure it is, links to the sources, and what it couldn't settle.

**3. Settle a hard choice.** Use this when a choice helps some people and costs others. It uses `simulate-discussion`.

```text
Should customers be able to cancel after we've started packing? Simulate a discussion with the people it affects.
```

You get a recommendation, what each person cares about, and what you give up. The people are made up. They help you think, but they don't tell you what your real customers want.

**4. Get the plan.** Back to `plan-with-me`.

```text
Write up the plan and save it to docs/plans/cancel-order.md
```

You get the decisions, the questions still open, and a few small pieces. Each piece says how you'll know it's done:

```text
1. Cancel before packing: done when a cancelled order leaves the packing list
2. Refund the payment: done when the refund shows up in the payment provider's test account
```

If you don't ask for a file, you see the plan in the reply, and it offers to save it.

**5. Say yes to writing down a promise.** When you settle something that later work could break by accident, it asks whether to write it down. "Cancelling is always free before packing" is a good example. Say yes, and it saves the rule where later sessions will see it.

**What you end up with.** A plan you agreed to, in pieces small enough to build and check one by one.

---

## Build one agreed piece

**When to use it.** You know what you want, and there's nothing left to decide.

No skill is needed here. We tried one, and it did [no better than just asking](../open-decisions.md#9-does-develop-earn-its-place-28-november-2026). What helps is saying which piece, asking for proof, and saying where to stop.

**1. Ask for one piece.**

```text
Build piece 1 of docs/plans/cancel-order.md. Prove it works, mark it done in the plan, then stop.
```

If the change is small, say what the user should see. "Add Cancel to unpacked orders. If packing starts before the customer confirms, explain why they can't cancel and keep the order on the packing list. Test both paths."

For an agreed UI, [build just the chosen interaction](ui.md#6-build-the-agreed-change). You can skip the design exercises.

**2. Look at the proof.** You should see a test or a real run that matches the piece's "done when". If you don't, ask:

```text
What did you run to check this, and what haven't you checked?
```

**3. Tidy up if the code is hard to follow.** This uses `simplify-code`.

```text
Simplify the code you just wrote. Don't change what it does.
```

It edits the code, reruns the checks, and tells you what is clearer now. It also says what it couldn't check.

**4. Check it, then move on.** See [Check a change before it ships](#check-a-change-before-it-ships). Then ask for piece 2.

If building shows that the plan was wrong, change the plan first: "We can't refund automatically. Update the plan before you go on."

**What you end up with.** One working piece, proof that it works, and a plan that shows what's left.

---

## Fix something that's broken

**When to use it.** You get an error, a wrong result, a crash, a slow page, or a test that fails only sometimes.

**1. Ask why.** Say what happened and what should have happened. This uses `diagnose`.

```text
A customer cancelled an order, but it still showed up on the packing list. Find out why. Don't change anything yet.
```

It tries to make the problem happen again before it explains it. You get the cause, the evidence, what it ruled out, what it's still unsure of, and the smallest fix.

If you have a guess, add it: "I think the list is out of date." It tests your guess instead of assuming you're right.

**2. Ask for the fix.**

```text
Fix it, and add a test that would have caught this.
```

When it can, it shows you the test failing on the old code and passing on the new code. If you don't need to see the cause first, ask for both at once: "Find the cause and fix it, with a test."

**3. Look for others like it.** Do this when something ended up in a state that makes no sense, such as cancelled and packed at once. Skip it for a typo or a wrong label. It uses `find-bad-states`.

```text
Could an order get into other combinations like that, that should never happen? Just tell me, don't change anything.
```

You get a diagram of how an order moves from step to step, and a list of what can go wrong, worst first. Each problem comes with the events that lead to it. It also says which parts are safe and why.

**What you end up with.** The real cause, a fix, a test that guards it, and a list of similar problems if you looked for them.

---

## Check a change before it ships

**When to use it.** A change is finished, and you're about to merge it. It doesn't matter who wrote it.

**1. Ask for a review.** This uses `review-change`.

```text
Review only the commits on this branch since it split from main. Leave local edits out. Check the result against docs/plans/cancel-order.md.
```

You get a list of problems, worst first. Each one says what sets it off, what goes wrong and where. It also says what it couldn't check. It changes nothing.

| To check | Say |
| --- | --- |
| Work you haven't committed | "Review my uncommitted changes." |
| One commit | "Review my last commit." |
| A pull request | "Review this pull request: [link]" |
| A screen | [Try the task on a narrow screen and with the keyboard](ui.md#7-try-to-break-it). Ask what was actually tested. |

An empty list means it found nothing. It doesn't mean the change is perfect.

**2. Pick what to fix.**

```text
Fix the two most serious ones, then run the tests again. Leave the rest.
```

**3. Check what happens when two things collide.** Do this if the change touches payments, order status, or anything two people can change at once. It uses `find-bad-states`.

```text
What if a customer cancels at the same moment we mark the order as packed? Can the order end up in a bad state? Don't change anything.
```

**4. Update the docs, if the project has any.** This uses `project-wiki`.

```text
Update the project docs for this change.
```

It changes only the pages that are now wrong.

**5. Say where to stop.** No skill is needed. If the code changed after review, rerun the affected checks. "Commit just the cancellation fix" stops locally. "Push this branch and open a PR against main" leaves the merge for later.

**What you end up with.** A change you've checked, with a clear list of what you chose not to fix.

---

## Understand a project

**When to use it.** You're new to a project, coming back to it, or tired of explaining it.

**1. Ask one question.** This uses `project-wiki`, but it writes no files for a single question.

```text
Why can't customers cancel once we start packing?
```

You get an answer that points to where the reason is written down. If nobody wrote the reason down, it says so instead of making one up.

**2. See how something moves.** This uses `find-bad-states`.

```text
Draw the life of an order as a diagram, and tell me which steps shouldn't be possible.
```

**3. Write it down for everyone.** This uses `project-wiki`.

```text
Write a project wiki for this repo, so a new person can understand what it does, why it works this way, and what they must not break.
```

You get a few pages in the project's docs folder, or in `docs/wiki/` if it has none. They cover what the system does, what its words mean, its rules, and why things were decided. Anything it couldn't find out is marked *Unknown*.

**4. Fill in the unknowns.** This uses `plan-with-me`.

```text
Question me about the open questions in the wiki, one at a time.
```

Then say "Update the wiki with what we decided."

**5. Keep it true.** Say so when a decision changes:

```text
We decided today that customers can cancel until the parcel leaves the shop, because packing now takes two days. Update the project docs.
```

It writes the new decision and marks the old one as replaced. The old reason stays, so people can see what changed.

**What you end up with.** Answers you can trace, and a few pages that save the next person from asking you.

---

## Stop, or pass the work on

**When to use it.** You're stopping halfway, switching tools, or giving a task to someone else.

### Carry on later

**1. Ask for a note before you stop.** This uses `handoff`.

```text
Write a handoff note so I can carry on in a new session. Save it to cancel-order-handoff.md
```

You get the goal, the decisions and why, what's done, what's half-finished, which checks ran, and one next step.

Say "write a handoff note". "Hand this off to an agent" means something else: give the task away now.

**2. Read the next step.** If you couldn't start it without asking a question, tell the agent what's missing.

**3. Start the new session with the note.**

```text
Read cancel-order-handoff.md. Check that it still matches the code, then do the next step.
```

Delete the note when the work is done. If it holds a decision that should last, put that in the project docs first.

### Give a big task to someone else

Use this when the task is large or open-ended, and whoever does it can't ask you questions. For a small, clear task, just ask. `sharpen-prompt` starts only when you type its name:

```text
/sharpen-prompt Find out why customers cancel their orders and tell us what to change.
```

You get a stronger version to copy, with the same goal. It adds what an expert would check, what to start from, and what would show the answer is wrong. It doesn't do the task.

**What you end up with.** A note or a prompt that makes sense to someone who wasn't there.

---

## All ten skills

| Skill | Use it to | Does it change your files? |
| --- | --- | --- |
| [`plan-with-me`](../../skills/plan-with-me/SKILL.md) | Turn an idea into decisions and a plan | Only to save a plan or a decision, if you say yes |
| [`research`](../../skills/research/SKILL.md) | Get an answer with sources | Only if you ask for a file |
| [`simulate-discussion`](../../skills/simulate-discussion/SKILL.md) | Settle a choice that affects people differently | No |
| [`diagnose`](../../skills/diagnose/SKILL.md) | Find the cause of a bug | Only if you ask for a fix |
| [`find-bad-states`](../../skills/find-bad-states/SKILL.md) | Find situations that should never happen | Only if you ask for a fix |
| [`review-change`](../../skills/review-change/SKILL.md) | Find problems in a change | Only if you ask for fixes |
| [`simplify-code`](../../skills/simplify-code/SKILL.md) | Make code easier to read | Yes, the code you point at |
| [`project-wiki`](../../skills/project-wiki/SKILL.md) | Explain a project and keep its decisions | Yes, but only the docs |
| [`handoff`](../../skills/handoff/SKILL.md) | Leave a note for the next session | Only the note, if you say where to save it |
| [`sharpen-prompt`](../../skills/sharpen-prompt/SKILL.md) | Make a prompt stronger before you give it away | No |

## Good to know

- **To install or update,** follow the [README](../../README.md#install).
- **`sharpen-prompt` starts only by name.** Type `/sharpen-prompt` in Claude Code, or `$sharpen-prompt` in Codex. The others can start automatically.
- **If the wrong skill starts, or none does, use the name.** Put it at the start of your message, such as `/diagnose` in Claude Code or `$diagnose` in Codex.
- **You need Python for three of them.** `review-change`, `find-bad-states` and `handoff` each run a small Python script on your computer. The scripts only read, and they don't use the network.

**For maintainers:** when you change a skill, check the steps on this page that use it.
