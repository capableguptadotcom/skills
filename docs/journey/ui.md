# Design a UI when you're not a designer

Takes one piece of UI from a hope to something that feels right. You say what you're hoping for, react to what you see, and craft it one small piece at a time.

**Status: draft.** We have tried each prompt once or twice, across eight small made-up interfaces such as a landing page, a tutor chat and a museum kiosk, and none on a real product. They use plain words, so there is nothing to install.

## When to use it

You know what you're hoping for, but not what it should look like or how it should move. It works for anything people look at or touch: a page, a form, a dashboard, a chat, or one small part of any of them.

| If you're thinking | Start at |
| --- | --- |
| "I have an idea and nothing else" | [Step 1](#1-find-the-moment) |
| "I love how this other thing feels" | [Step 2](#2-borrow-a-feeling) |
| "I know what it's for, but not how it should look" | [Step 3](#3-try-a-few-versions) |
| "Something feels off and I can't say why" | [When you don't have the words](#when-you-dont-have-the-words) |
| "It works, but it feels dead" | [Step 5](#5-make-it-respond) |
| "People are about to use it" | [Step 6](#6-try-to-break-it) |

Fill in the `[blanks]` before you send a prompt. Three examples, to show how small and plain an answer can be:

| Blank | A form | A dashboard | A chat |
| --- | --- | --- | --- |
| `[what you're making]` | a sign-up form | a usage dashboard | a help chat |
| `[who it's for]` | someone trying us for the first time | someone about to walk into a meeting | someone who is stuck |
| `[a feeling]` | effortless | sure of the numbers | listened to |
| `[one small moment]` | the email turns out to be taken | a number changes | the chat doesn't know the answer |

To go through all of it with one prompt:

```text
I want to design [what you're making] for [who it's for]. I hope it feels [a feeling], but I don't know what it should look like. Work through it with me one step at a time: what they came for, what it could feel like, a few versions, how it moves, then what breaks it. Stop after each step so I can react.
```

## The steps

You will go back and forth. That is the work, not a mistake.

### 1. Find the moment

A screen is one side of a conversation. Someone arrives with something on their mind, and the screen answers. So start with one person in one moment, not the whole product.

```text
I want to design [what you're making]. Don't build anything yet. Ask me one question at a time about who uses it, what just happened to them and what they need to know. Then write it as a short conversation between that person and the screen.
```

Read the conversation out loud. If it sounds awkward, the screen will be too.

### 2. Borrow a feeling

Good references often come from outside software, such as a paper map, a good host or a light switch. Take the reason it feels good, not the look.

```text
Think about the main thing people do in [what you're making]. What does it remind you of, outside software? Give me three things, how each one feels, and the one part worth borrowing. Don't build anything yet.
```

If you already have a reference, say "Ask me what I like about it before you use anything from it."

### 3. Try a few versions

You can't judge what you haven't seen, and one word can mean many things. "Calm" could mean less to look at, nothing to choose, or nothing to worry about. "Fun" could mean playful, surprising or fast. Ask to see the difference.

```text
I want [what you're making] to feel [a feeling], but I don't know exactly what I mean by that. Make three working versions, each with a different meaning of that feeling. Tell me each meaning in one line, then stop so I can react. Keep them separate from the real product.
```

If people will talk to your product, try a rough voice here too. The pauses and the tone are part of the design.

### 4. Craft one piece at a time

Pick the closest version, then one small part of it. Stay with that part until it feels right.

```text
Let's work only on this moment: [one small moment]. Show me two small working versions, and tell me honestly what isn't working in each. Keep a list of what we kept, what we dropped and what is still open.
```

Say what you felt before you suggest a fix. "I wasn't sure it saved" helps more than "make it green". If two tries miss, stop adjusting and think differently:

- **Remove it.** Do we need this at all?
- **Exaggerate it.** Go far too big or too quiet, then come back.
- **Swap the world.** How would a kitchen or a game do this?
- **Go up a level.** The colours may be fine and the layout wrong, or the layout fine and the idea wrong.

### 5. Make it respond

Good apps move all the time, but mostly because you did something. Ask whether each movement goes **with** you or makes you **wait and watch**.

| Kind | Example | Use it |
| --- | --- | --- |
| **Response:** it moves because you did | A list follows your finger; a button gives when pressed | Always, and at once |
| **Change:** one thing becomes another | A small bar opens into a full one | When people might lose their place |
| **Show:** it moves by itself | A celebration | Rarely, for rare moments |

```text
Make this moment feel alive: [one small moment]. For each thing that moves, tell me whether it responds to what I did, shows what changed, or moves by itself. Keep the first two quick, and never make me wait for them. Drop the third unless the moment is rare. Respect the reduced motion setting.
```

What others can teach you here:

| Look at | Borrow | Be careful |
| --- | --- | --- |
| **[Apple](https://developer.apple.com/videos/play/wwdc2018/803/)** | It reacts the moment you touch it. Things leave the way they came. You can change your mind halfway | It [advises against](https://developer.apple.com/design/human-interface-guidelines/motion.md) adding extra movement to things people do often |
| **[X on iPhone](https://9to5mac.com/2026/12/21/x-liquid-glass-iphone/)** | The bar shrinks as you scroll, so it gets out of your way while you read | [Some people](https://www.eyerys.com/articles/news/x-gets-apples-liquid-glass-design-update-and-many-users-arent-happy-especially-android) find see-through bars over photos and text hard to read |
| **[Emil Kowalski](https://github.com/emilkowalski/skills)** | Ask how often people will see it and what it is for. No good answer means no animation | A delay that charms once is annoying the hundredth time |

### 6. Try to break it

It looks right with tidy content. Real names are long, connections drop and people click twice.

```text
Try to break [what you're making] with the worst realistic content, a slow or failed connection, impatient clicking and a phone-sized window. Skip what doesn't apply. Tell me what goes wrong, worst first. Don't fix anything yet.
```

Before you ship, have the code reviewed. If you use our skills, that is `review-change`.

### 7. Keep what you corrected

Otherwise the next session makes the same mistakes.

```text
Go through this session and list what I corrected or chose about the design, as rules, each with my reason. Leave out how I asked you to work. Mark any reason you're guessing. Show me the list first, then save only the ones I approve in DESIGN.md.
```

After about three different screens, ask which choices keep repeating. Those become your template. One screen only gives you guesses.

## What you end up with

- A screen you chose by reacting to real versions, not a random guess from an agent
- Movement that answers people, and nothing that makes them wait
- A list of what breaks, found before your users do
- Your taste saved as rules for the next screen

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
