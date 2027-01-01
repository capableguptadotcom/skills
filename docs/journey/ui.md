# Design a UI when you're not a designer

Start with the decision you still need to make. If the change is already clear, skip the prototypes and [build it](#6-build-the-agreed-change).

**Draft.** We have tried the skill and most of the prompts on small made-up examples. They still need testing on a real product.

## Skills to install

With the skills installed, you say what you want in your own words and the agent follows the steps for you. Without them, copy the prompts below. One command installs all six:

```sh
npx skills add capableguptadotcom/skills --full-depth --skill design-with-me design-engineering choreograph gestures improve-animations pick-ui-library --copy -y
```

- **Find what you want.** `design-with-me` takes you from a feeling to versions you can try, then to the one you choose.
- **Build it and make it move.** The other five are [design engineering skills](https://github.com/capableguptadotcom/skills/tree/main/design-engineering), adapted from another open-source collection. Use them once you know what you want.

| Say | Skill | What it does |
| --- | --- | --- |
| Make this form **feel friendlier**. | [design-with-me](https://github.com/capableguptadotcom/skills/blob/main/skills/design-with-me/SKILL.md) | Shows you versions of a feeling to try, and changes the real screen only when you say so. |
| **Polish** this dropdown. | [design engineering](https://github.com/capableguptadotcom/skills/blob/main/design-engineering/skills/design-engineering/SKILL.md) | Builds or polishes one component, and decides whether it should move at all. |
| Bring these cards in **one after another**. | [choreograph](https://github.com/capableguptadotcom/skills/blob/main/design-engineering/skills/choreograph/SKILL.md) | Makes several things move as one. |
| Let me **swipe** this panel closed. | [gestures](https://github.com/capableguptadotcom/skills/blob/main/design-engineering/skills/gestures/SKILL.md) | Makes dragging and swiping follow the finger. |
| There's **too much animation** here. Tone it down. | [improve-animations](https://github.com/capableguptadotcom/skills/blob/main/design-engineering/skills/improve-animations/SKILL.md) | Reviews, fixes or removes movement you already have. |
| **/pick-ui-library** I need a command menu. | [pick-ui-library](https://github.com/capableguptadotcom/skills/blob/main/design-engineering/skills/pick-ui-library/SKILL.md) | Picks a component library. Runs only when you type its name. |

## When to use it

You know what you're hoping for, but not what it should look like or how it should move. It works for anything people look at or touch, new or existing: a page, a form, a dashboard, a chat, or one small part of any of them. A screenshot, a link or a short description is enough to start.

| If you're thinking | Start at |
| --- | --- |
| "I have an idea and nothing else" | [Step 1](#1-find-the-moment) |
| "I love how this other thing feels" | [Step 2](#2-borrow-a-feeling) |
| "I know what it's for, but not how it should look" | [Step 3](#3-try-a-few-versions) |
| "Something feels off and I can't say why" | [When you don't have the words](#when-you-dont-have-the-words) |
| "It works, but it feels dead" | [Step 5](#5-make-it-respond) |
| "We picked a version. Make it real" | [Step 6](#6-build-the-agreed-change) |
| "People are about to use it" | [Step 7](#7-try-to-break-it) |

Fill in the `[blanks]` before you send a prompt. Three examples, to show how small and plain an answer can be:

| Blank | A form | A dashboard | A chat |
| --- | --- | --- | --- |
| `[what you're making]` | a sign-up form | a usage dashboard | a help chat |
| `[who it's for]` | someone trying us for the first time | someone about to walk into a meeting | someone who is stuck |
| `[a feeling]` | effortless | sure of the numbers | listened to |
| `[one small moment]` | the email turns out to be taken | a number changes | the chat doesn't know the answer |

To explore a design before changing the product, start here.

```text
Help me design [what you're making] for [who it's for]. I hope it feels [a feeling], but I don't know what it should look like. Start with what they need to do. Then help me compare a few prototypes with the same sample data, refine one and test it. Stop after each step for my reaction. If a real screen exists, leave it alone until I ask you to build the change.
```

## The steps

You will go back and forth. That is the work, not a mistake.

### 1. Find the moment

A screen is one side of a conversation. Someone arrives with something on their mind, and the screen answers. So start with one person in one moment, not the whole product.

```text
I want to design [what you're making]. Don't build anything yet. Ask me one question at a time about who uses it, what just happened to them and what they need to know. Then write it as a short conversation between that person and the screen.
```

Pick a task you can watch someone do. For example, can someone tell which changes still need attention after a save fails?

### 2. Borrow a feeling

Good references often come from outside software, such as a paper map, a good host or a light switch. Take the reason it feels good, not the look.

```text
Think about the main thing people do in [what you're making]. What does it remind you of, outside software? Give me three things, how each one feels, and the one part worth borrowing. Don't build anything yet.
```

If you already have a reference, say "Ask me what I like about it before you use anything from it."

### 3. Try a few versions

You can't judge what you haven't seen, and one word can mean many things. "Calm" could mean less to look at, nothing to choose, or nothing to worry about. "Fun" could mean playful, surprising or fast. Ask to see the difference.

```text
I want [what you're making] to feel [a feeling], but I don't know exactly what I mean by that. Make three separate prototypes with the same sample data, each with a different meaning of that feeling. Reuse our components where they fit. Tell me each meaning in one line, then let me try the same task in all three. If a real screen exists, leave it alone.
```

Which version makes the task easier? Where did you hesitate? [Keep prototypes separate from production code](https://www.gov.uk/service-manual/design/making-prototypes).

### 4. Craft one piece at a time

Pick the closest version, then one small part of it. Stay with that part until it feels right.

```text
In a prototype, focus on this moment: [one small moment]. Show me two ways to make it clear what happened and what I can do next. Tell me what each makes harder. If a real screen exists, leave it alone.
```

Say what you felt before you suggest a fix. "I wasn't sure it saved" helps more than "make it green". If two tries miss, stop adjusting and think differently:

- **Remove it.** Do we need this at all?
- **Exaggerate it.** Go far too big or too quiet, then come back.
- **Swap the world.** How would a kitchen or a game do this?
- **Go up a level.** The colours may be fine and the layout wrong, or the layout fine and the idea wrong.

### 5. Make it respond

People need to know that the tap registered and whether the action succeeded. Those can happen seconds apart. A change of words can be enough.

| Kind | Example | Use it |
| --- | --- | --- |
| **Response:** it moves because you did | A list follows your finger | When it helps you control the action |
| **Change:** one thing becomes another | A small bar opens into a full one | When people might lose their place |
| **Show:** it moves by itself | A celebration | Rarely, for rare moments |

```text
In a separate prototype, make this moment respond: [one small moment]. React right away. If it takes time, show progress, confirm success only when it happens and show how to recover from failure. Keep the feedback clear with reduced motion. If a real screen exists, leave it alone.
```

What others can teach you here:

| Look at | Borrow | Be careful |
| --- | --- | --- |
| **[Apple](https://developer.apple.com/videos/play/wwdc2018/803/)** | It reacts the moment you touch it. Things leave the way they came. You can change your mind halfway | It [advises against](https://developer.apple.com/design/human-interface-guidelines/motion.md) adding extra movement to things people do often |
| **[X on iPhone](https://9to5mac.com/2026/12/21/x-liquid-glass-iphone/)** | The bar shrinks as you scroll, so it gets out of your way while you read | [Some people](https://www.eyerys.com/articles/news/x-gets-apples-liquid-glass-design-update-and-many-users-arent-happy-especially-android) find see-through bars over photos and text hard to read |
| **[Design engineering skills](https://github.com/capableguptadotcom/skills/tree/main/design-engineering)** | Ask how often people will see it and what it is for. No good answer means no animation | A delay that charms once is annoying the hundredth time |

### 6. Build the agreed change

Start here for a small change you already understand. Name what to keep from the prototype so the example data and discarded ideas stay out of the product.

```text
Implement only the agreed interaction on the real screen. Use the existing components and data flow. Test the intended result and what happens if the action fails or someone repeats it. Show me what you checked, then stop.
```

Check that someone using a screen reader can [hear the save result without moving focus](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). A simulated save leaves the real integration unverified. For a larger change, [build one agreed piece](everyday-work.md#build-one-agreed-piece).

### 7. Try to break it

It looks right with tidy data. Real names are long, connections drop and people click twice.

```text
Review [what you're making] using sample data. Try the main task with just the keyboard and on a narrow phone screen. Try long text, a repeated action and recovery from a failure. Report the worst problems first, what you tried and what you couldn't verify. Don't edit anything.
```

[Watch someone try the task](https://www.gov.uk/service-manual/user-research/using-moderated-usability-testing) without coaching. Can they see what failed and recover without repeating a successful action? Before shipping, [review the code change](everyday-work.md#check-a-change-before-it-ships) too.

### 8. Keep what you corrected

Save a choice only if it should guide another screen.

```text
Which design choices from this session should carry over to other screens? Show me each choice and the reason I gave. Leave unknown reasons open. Wait for approval before saving anything in our design docs.
```

Keep one-off preferences with the task. A shared component is a good place to enforce a rule that applies everywhere.

## What you end up with

- A screen you chose by reacting to real versions, not a random guess from an agent
- Movement that answers people, and nothing that makes them wait
- A list of what breaks, found before your users do
- A short record of any choices you want to reuse

## When you don't have the words

Say the moment, the feeling and a comparison:

> When I **(the moment)**, I feel **(how it feels now)**. I want it to feel **(how it should feel)**, like **(something you know)**, not like **(something it reminds you of now)**.

For example:

- When I **reach the payment step**, I feel **rushed**. I want it to feel **safe**, like **a good bank clerk**, not like **a ticket machine with a queue behind me**.
- When I **open the settings**, I feel **lost**. I want it to feel **obvious**, like **a light switch**, not like **a cockpit**.

If you can't say why, ask:

```text
Something about [what you're making] feels off and I can't explain why. Look at it and give me three possible reasons in plain words, with the design name for each. Ask me which is closest. Don't change anything yet.
```

| You feel | It's often called | You can say |
| --- | --- | --- |
| Lost | Hierarchy | "Make the thing I came for the first thing I see" |
| Overwhelmed | Clutter | "What can go? List it before you remove it" |
| Unsure it worked | Feedback | "Show me whether it's saving, saved or failed" |
| Unsure what to press | Affordance | "Make it obvious what I can press and what it will do" |
| Slowed down | Friction | "Count my steps and cut the ones I don't need" |
| Distracted | Motion | "Only move things because I did something" |
| It's dead | Responsiveness | "Make it react the moment I touch it" |
| It's cold, or not us | Tone | "Show me three characters for this, in words and looks" |

If the change doesn't fix the feeling, the name was wrong. Say what you still feel.
