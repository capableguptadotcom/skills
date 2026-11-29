# Training video: from idea to shipped code

An 18-minute chaptered video that teaches the team how to think with this pack, from an idea to reviewed code. Every prompt and output on screen comes from real headless Claude Code sessions run with the pack installed. Failures and surprises are left in and labelled.

**Watch:** the MP4 is attached to the [training video release](https://github.com/capableguptadotcom/skills/releases/tag/training-video-v1).

## Chapters

1. **How to think about it**: what a skill is, the pack, the loop, and three questions to ask before every prompt.
2. **New project**: AgentBoard, from one sentence to reviewed code in 11 steps.
3. **Inherited codebase**: `payment_service` has few docs. Recover the system, decide the gaps, fix a real refund bug.
4. **Documented codebase**: Screen-AI. One feature, reading the glossary and decision records first and reviewing against them.
5. **Cheat sheet**: what to type, how to read what comes back, and four common mistakes.

## What is here

| Path | What |
| --- | --- |
| `captures/<scenario>/` | `capture.json` holds every step: the prompt, the skill that loaded, cost and time, the final reply and verbatim excerpts. `NOTES.md` says what to look at. `artifacts/` holds the plans, wiki pages and diffs the sessions wrote. Raw transcripts are not committed. |
| `script/narration.json` | Narration for each scene. `{cue:name}` marks the word an animation waits for. |
| `tts/` | `make_vo.py` voices the narration with Kokoro and writes `video/public/vo/manifest.json`: each scene's duration, cue times and word timings, which drive captions. `encode.sh` turns the WAVs into the committed MP3s. |
| `video/` | The Remotion project. `src/kit/` has the shared pieces (terminal replay, document card, the loop diagram, timing). `src/scenes/` has one file per chapter. `src/prompts.ts` lists the prompts the player page shows. |
| `video/player/` | An interactive page: a Remotion Player with a chapter rail, seeking, speed control and copyable prompts. |

## Update the video

Send feedback to the maintainers. To change a scene:

```sh
cd training/video && npm ci
# 1. Edit the scene in src/scenes/ and/or its text in ../script/narration.json
# 2. Re-voice only the scenes whose text changed (needs ../tts/requirements.txt in a venv)
cd ../tts && python make_vo.py ../script/narration.json --out ../video/public/vo --only c1-02 && sh encode.sh
# 3. Preview, then render
cd ../video && npx remotion studio
npx remotion render src/index.ts SkillsVideo out/skills-video.mp4 --codec=h264 --crf=20
# 4. Player page, built into dist/player
node player/build.mjs
```

Each scene's length follows its narration, so the timing and cues move with the text. Attach the new MP4 to a new `training-video-vN` release.

New footage should come from a real run. Keep the prompt exactly as typed, and quote the output word for word. Record each step's cost and time. Keep failed runs in and label them. Rerun a step to get a nicer result only if you show both attempts.

## Honesty notes

- Each step ran once.
- The with-and-without-skill comparison, on AgentBoard planning, is a single run: a smoke test, not a measurement.
- The AgentBoard clock bug was planted, and the video says so. The race found by `review-change` and the payment refund bug were real.
- The runs used the pack at `main` 7e376d1, before `deepen-prompt` was merged. `project-wiki` was copied from its branch.
