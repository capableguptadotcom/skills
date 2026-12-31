# Training video v2: script and storyboard (draft for review)

> Four scenes (H1, H2, H5 and W1) were withdrawn in December 2026 and need new examples. The structure below still shows where they go.

## What's wrong with v1

- **It's a tour of what happened, not a lesson.** 13 of its 18 minutes replay sessions step by step. The ideas they illustrate get two minutes at the start (the loop scene packs ten concepts into 38 seconds).
- **It assumes the vocabulary.** It uses *invariant, ADR, slice, walking skeleton, idempotency key, regression test, base revision, race* and *heartbeat* without ever explaining them. Someone new to building software loses the thread in the first scenario.
- **There are too many details per scene.** "Report every ten seconds, refresh every five, fifteen-second lag", "seconds against milliseconds, eight hours late". These are true, but they don't teach anyone how to think.
- **The three scenarios repeat each other.** Each one walks the whole loop again, so the lessons blur.
- **The visuals are mostly terminal replays.** There's almost no picture of the *idea*: why deciding early is cheap, what a slice is, what a test proves.

## Who v2 is for

Someone who can prompt an agent but hasn't built or maintained software in a team. They don't yet know what a design decision, architecture, a test or a decision record is, or why any of it matters.

After about 12 minutes they should be able to:

1. Say why code is the cheap part and decisions are the expensive part.
2. Name the five habits, and the skill that helps with each.
3. Type a good prompt for each habit, and tell whether the answer that comes back is good.

## Rules for the new cut

- **One idea per scene:** the idea, then a picture of it, then real proof (at most about 30 s from a capture), then one takeaway line on screen.
- **Word cards:** every technical word gets one the first time it's said, a plain definition of 12 words or fewer. There are about 15 in the whole video.
- **Numbers:** at most three per scene, and only ones a beginner can feel (money, minutes, counts).
- **Real data only.** All proof comes from the existing captures, so no new sessions are needed. Failures stay labelled.
- **Length:** about 1,800 words of narration at the current Kokoro pace, about 12–13 minutes.

## Structure

| # | Part | Scenes | ~Time |
| --- | --- | --- | --- |
| 1 | Why it goes wrong | Hook · A feature is a pile of questions · Later costs more · Two facts about agents | 3:45 |
| 2 | Five habits | The loop · Decide · Write it down · Build thin · Prove it · Investigate | 7:40 |
| 3 | Where you start | New, inherited and documented codebases on one map | 1:15 |
| 4 | Cheat sheet | What to type and what a good answer looks like · Close | 2:00 |

---

## Part 1: Why it goes wrong

### P1 Hook (≈40 s)

> Ask an agent for a feature and you'll have working-looking code in a minute. {cue:but}So why does software still go wrong? {cue:ice}Because code is only the part you can see. {cue:below}Underneath are decisions: what to build, what to leave out, what each word means, and how you'd know it works. {cue:agent}If you don't make those decisions, the agent makes them for you, quietly. {cue:this}This video teaches five habits for making them yourself, and the skills that help.

**Visual:** an iceberg. Above the water, a code block types itself. Below it, labelled layers appear on cue: *Decisions*, *Words*, *Proof*, *Memory*.

### P2 A feature is a pile of questions (≈75 s)

> Take one sentence: show which of our agents are alive. {cue:tree}Sounds simple. Now ask what it means. Alive means the program is running, or that it's doing work? How often do we check? What happens when an agent restarts? Who's allowed to see the board? {cue:count}One sentence hides a dozen decisions. {cue:code}Code is just those decisions, written so a computer can run them. {cue:design}Making them on purpose is design. How the parts fit together is architecture. {cue:you}Neither needs a degree. It needs you to ask the questions before the code answers them for you.

**Visual:** the sentence sits in the centre and a tree grows out of it with 12 question leaves, all real questions from the AgentBoard grilling. At the end, each leaf is marked *you decide* or *decided silently*.
**Word cards:** *Design*: choosing on purpose what the software does. *Architecture*: how the parts fit together and talk to each other.

### P3 The later you find it, the more it costs (≈60 s)

> A wrong decision gets more expensive at every step it survives. {cue:chat}Found in a conversation, it costs a sentence. {cue:plan}In a plan, a paragraph. {cue:code}In code, a rewrite and new tests. {cue:prod}Found by a customer, it costs an outage, and their trust. {cue:real}In our AgentBoard session, the agent found a broken idea at the cheapest point. We'd agreed on a counter that resets when an agent restarts, so a restarted agent would look dead forever. {cue:fix}Fixing it took one sentence. {cue:lesson}That's why the first habit is deciding.

**Visual:** a staircase of four steps: *Chat → Plan → Code → Customer*. A cost bar grows at each step. The restart-counter card drops onto *Chat*, stamped *fixed in one sentence*.
**Proof:** the c1-03 excerpt about the restart counter.

### P4 Two facts about agents (≈50 s)

> Two facts about agents shape everything else. {cue:fill}One: it fills gaps. If something isn't decided, it picks something reasonable and keeps going, and it may not tell you. {cue:forget}Two: it forgets. Each new session starts from what's in the files, not from what you said yesterday. {cue:habits}So decisions need to be made before it builds, and written where the next session will read them. The five habits handle both.

**Visual:** a split screen. On the left, the agent paves over a gap in a road with a dashed *guess*. On the right, chat bubbles fade away while files on a shelf stay put.

## Part 2: Five habits

### H0 The loop (≈40 s)

> Here are the habits, as a loop. {cue:1}Decide. {cue:2}Write it down. {cue:3}Build one thin slice. {cue:4}Prove it works. {cue:5}And when something surprises you, investigate before you change anything. {cue:skills}Each habit has skills that do it with you. You don't need their names: describe the work, and the agent picks the matching skill. {cue:dont}Each skill also refuses part of the job. Planning doesn't write code, and a review doesn't edit. That boundary keeps the agent from running ahead of you.

**Visual:** a loop of five nodes. Skill chips snap onto each node in the existing colours.
**Word card:** *Skill*: a folder of instructions that teaches the agent one job.

### H3 Build one thin slice (≈80 s): shape-change plan; building needs no skill

> Habit three: build one thin slice at a time. {cue:layers}A common plan builds in layers: first the database, then the server, then the screen. Nothing works until the last layer lands, so you can't check anything for weeks. {cue:cake}Think of a cake. Don't bake each layer separately. Cut one thin slice through all of them. {cue:skeleton}Our first slice was tiny: one agent, reporting over the real network, showing up on the board. Plain, but real, end to end. {cue:done}Every slice ends in "done when": a check anyone can run. {cue:prompt}Then building is the short part. The prompt: build slice one, prove it with a test, mark it done, stop. {cue:stop}That last word matters. One slice, then you look.

**Visual:** a layer cake beside a slice. The horizontal layers grey out with *nothing usable until the last layer*; the vertical slice glows with *usable on day one*. Then a plan card with its *Done when* lines.
**Word cards:** *Slice*: a thin piece that works end to end. *Walking skeleton*: the smallest version that runs the whole path.
**Proof:** the c1-06 slice list and the c1-08 *done when* lines.

### H4 Prove it works (≈110 s): review-change, map-states

> Habit four: prove it works. {cue:test}A test is a small program that asks one yes-or-no question about your code: given this, do we get that? {cue:fail}A test only means something if it could fail. {cue:break}AgentBoard's tests all passed the first time, which is suspicious. So the agent broke the code five ways on purpose, and checked that the tests caught each one. {cue:red}Better still: write the test first, watch it fail, then make it pass. Red, then green. {cue:green}But passing tests only prove what you thought to check. {cue:review}So the last step is a review against what you agreed: the plan, the rules, the glossary. {cue:race}On AgentBoard, all twenty tests passed, and review change still found a real bug nobody planted. A report that arrived at the wrong half second was accepted, and the agent still showed as stale. {cue:timeline}It proved it with a timed script, and changed nothing. A review reports. You decide. {cue:done}So when an agent says done, ask: which checks ran, and what wasn't checked?

**Visual:** a test drawn as a yes/no gate. A red light turns green. A hammer hits the code five times, and a test lights red at each hit. Then the race timeline from v1, with plainer labels: *report starts 29.0 s · board marks it stale 30.0 s · report finishes 30.5 s → wrong state*.
**Word cards:** *Test*: a check that runs your code and says pass or fail. *Review*: reading a change to find problems before it ships.
**Proof:** c1-10 and c1-12.

## Part 4: Cheat sheet

### C1 What to type, and what good looks like (≈90 s)

> Here's the whole thing on one page. {cue:r1}New idea: grill me before we design anything. A good sign: one question at a time, each with a recommendation. {cue:r2}Write it down: write the project wiki, or record these decisions. A good sign: it says unknown instead of guessing. {cue:r3}Plan: plan slice one into a file. A good sign: every slice ends in done when. {cue:r4}Build: build slice one, prove it, mark it done, stop. A good sign: a test that failed before it passed. {cue:r5}Review: review my branch against the plan. A good sign: findings with a location and evidence, and no edits. {cue:r6}Bug: describe what you saw, and ask why. A good sign: it reproduces the bug before it explains it. {cue:three}And before every prompt, three questions. Is it decided? Is it written down? Can I prove it?

**Visual:** a table that fills in row by row, with columns *Habit · You type · Good answer looks like*. It ends on a badge with the three questions. This frame doubles as a printable one-pager.

### C2 Close (≈30 s)

> Install the pack in each repository and commit it, so the whole team has the same version. If a skill does the wrong thing, tell the maintainers what you asked, what it did, and what should have happened. {cue:end}Decide. Write it down. Build thin. Prove it. Investigate before you change. Code is the cheap part now. These habits are the job.

---

## What's cut from v1, and why

| v1 scene | Fate | Reason |
| --- | --- | --- |
| c1-04 research and discussion detail | One line in H1 | Seven cited systems and the distinct voices are detail; the lost idea is the lesson (H2) |
| c1-08 15-second timing arithmetic | Cut | True, but you need to know the system to follow it |
| c1-09 with/without-skill comparison | Cut; noted in `training/README.md` | It's a smoke test aimed at skeptics, not beginners |
| s03 pack-in-colours list | Replaced by skill chips on the loop | Skills are learned at the habit where they're used, not as a list |
| s91 seven read-back checks, s92 four mistakes | Merged into C1 *good sign* column | One table instead of three lists |

## Production notes

- **New kit pieces:** WordCard (definition pop-up, bottom left, held for about 4 s), Iceberg, QuestionTree, CostStairs, CakeSlice, TestGate (red/green and the hammer) and CheatTable.
- **Reused:** Terminal (excerpts cut to at most 6 lines), FlowMap (reduced to 5 nodes), the Race timeline, DocCard, captions and the chapter player.
- **No new captures.** Every quote and number above is in `captures/*/capture.json`.
- **The 1080p MP4 still goes to the release.** The player's chapters become the four parts.
