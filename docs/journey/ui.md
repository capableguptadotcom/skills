# Design a UI when you're not a designer

Start with the decision you still need to make. If the change is already clear, skip the prototypes and [build it](#6-build-the-agreed-change).

**Draft.** We have tried several prompts on small examples. They still need testing on a real product. There is nothing to install.

## When to use it

You know what you're hoping for, but not what it should look like or how it should move. The example is an orders screen for a small shop. Swap in your own.

| If you're thinking | Start at |
| --- | --- |
| "I have an idea and nothing else" | [Step 1](#1-find-the-moment) |
| "I love how this other thing feels" | [Step 2](#2-borrow-a-feeling) |
| "I know what it's for, but not how it should look" | [Step 3](#3-try-a-few-versions) |
| "Something feels off and I can't say why" | [When you don't have the words](#when-you-dont-have-the-words) |
| "It works, but it feels dead" | [Step 5](#5-make-it-respond) |
| "We picked a version. Make it real" | [Step 6](#6-build-the-agreed-change) |
| "People are about to use it" | [Step 7](#7-try-to-break-it) |

To explore a design before changing the product, start here.

```text
I'm rethinking the orders screen so packing feels calm. Ask who uses it and what they need to do. Then help me compare a few prototypes with the same sample orders, refine one and test it. Stop after each step for my reaction. Leave the real screen alone until I ask you to build the change.
```

## The steps

You will go back and forth. That is the work, not a mistake.

### 1. Find the moment

A screen is one side of a conversation. Someone arrives with something on their mind, and the screen answers. So start with one person in one moment, not the whole product.

```text
I want to rethink the orders screen. Don't build anything yet. Ask me one question at a time about who uses it, what just happened to them and what they need to know. Then write it as a short conversation between that person and the screen.
```

Pick a task you can watch someone do. For example, can a packer tell which order still needs attention after a save fails?

### 2. Borrow a feeling

Good references often come from outside software, such as a paper list or a kitchen ticket. Take the reason it feels good, not the look.

```text
What does marking an order as packed remind you of, outside software? Give me three things, how each one feels, and the one part worth borrowing. Don't build anything yet.
```

If you already have a reference, say "Ask me what I like about it before you use anything from it."

### 3. Try a few versions

You can't judge what you haven't seen. "Calm" could mean less to look at, nothing to choose, or nothing to worry about, so ask to see the difference.

```text
Make two separate prototypes of the orders screen with the same sample orders and our existing components. In one, help me focus on the next order. In the other, help me spot exceptions across the queue. Let me try the same task in both. Leave the real screen alone.
```

With one failed save in the sample, try finding the order that needs attention. Which version makes it easier? [Keep prototypes separate from production code](https://www.gov.uk/service-manual/design/making-prototypes).

### 4. Craft one piece at a time

Pick the closest version, then one small part of it. Stay with that part until it feels right.

```text
In the prototype, work only on the moment an order gets marked as packed. Show me two ways to keep my place in the queue. Tell me what each makes harder. Leave the real screen alone.
```

Say what you felt before you suggest a fix. "I wasn't sure it saved" helps more than "make it green". If two tries miss, stop adjusting and think differently:

- **Remove it.** Do we need this at all?
- **Exaggerate it.** Go far too big or too quiet, then come back.
- **Swap the world.** How would a kitchen or a game do this?
- **Go up a level.** The colours may be fine and the layout wrong, or the layout fine and the idea wrong.

### 5. Make it respond

The packer needs to know the tap registered and whether the order saved. Those can happen seconds apart. A change of words can be enough.

| Kind | Example | Use it |
| --- | --- | --- |
| **Response:** it moves because you did | A list follows your finger | When it helps you control the action |
| **Change:** one thing becomes another | A small bar opens into a full one | When people might lose their place |
| **Show:** it moves by itself | A celebration | Rarely, for rare moments |

```text
In a separate prototype of the orders screen, show what happens when marking an order as packed. Respond right away, show Packed only after the save succeeds and let me retry a failure. Keep the feedback clear with reduced motion. Leave the real screen alone.
```

What others can teach you here:

| Look at | Borrow | Be careful |
| --- | --- | --- |
| **[Apple](https://developer.apple.com/videos/play/wwdc2018/803/)** | It reacts the moment you touch it. Things leave the way they came. You can change your mind halfway | It [advises against](https://developer.apple.com/design/human-interface-guidelines/motion.md) adding extra movement to things people do often |
| **[X on iPhone](https://9to5mac.com/2026/12/21/x-liquid-glass-iphone/)** | The bar shrinks as you scroll, so it gets out of your way while you read | [Some people](https://www.eyerys.com/articles/news/x-gets-apples-liquid-glass-design-update-and-many-users-arent-happy-especially-android) find see-through bars over photos and text hard to read |
| **[Emil Kowalski](https://github.com/emilkowalski/skills)** | Ask how often people will see it and what it is for. No good answer means no animation | A delay that charms once is annoying the hundredth time |

### 6. Build the agreed change

Start here for a small change you already understand. Name what to keep from the prototype so the example data and discarded ideas stay out of the product.

```text
On the real orders screen, implement just the agreed change to marking an order as packed. Use the existing controls and save operation. Show progress, prevent duplicate saves and let me retry a failure. Test that Packed appears only after success. Show me what you checked, then stop.
```

Check that someone using a screen reader can [hear the save result without moving focus](https://www.w3.org/WAI/WCAG22/Understanding/status-messages.html). A simulated save leaves the real integration unverified. For a larger change, [build one agreed piece](everyday-work.md#build-one-agreed-piece).

### 7. Try to break it

It looks right with tidy data. Real names are long, connections drop and people click twice.

```text
Review the orders screen using sample data. Try marking an order as packed with just the keyboard and on a narrow phone screen. Try a long name, a double click and a failed save followed by a retry. Report the worst problems first, what you tried and what you couldn't verify. Don't edit anything.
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

> When I **open the orders screen in the morning**, I feel **lost**. I want it to feel **calm**, like **a kitchen ticket**, not like **a control room**.

If you can't say why, ask:

```text
The orders screen makes me feel lost and I can't explain why. Look at it and give me three possible reasons in plain words, with the design name for each. Ask me which is closest. Don't change anything yet.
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
