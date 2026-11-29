# Training video: five habits for building software with an agent

A 9-minute video for people new to building software. It explains why software goes wrong when an agent writes the code, then teaches five habits and the skills that help with each. Every example on screen comes from real headless Claude Code sessions run with the pack installed. Failures are left in and labelled.

**Watch:** the MP4 is attached to the [training video release](https://github.com/capableguptadotcom/skills/releases/tag/training-video-v2).

## Parts

1. **Why software goes wrong:** code is the visible tip, and the decisions underneath are the real work. One sentence of spec hides a dozen decisions. A wrong decision gets more expensive at every step. The agent fills gaps and forgets between sessions.
2. **Five habits:** the loop and where the skills sit on it. Then each habit with one real example: decide before you build, write it down, build one thin slice, prove it works, and investigate before you change anything.
3. **Where you start:** a new project, an inherited codebase with few docs and a documented one, on the same loop.
4. **Cheat sheet:** what to type for each habit, what a good answer looks like, and the three questions to ask before every prompt.

Each scene has one idea, a picture of it, real proof from a session and one line to remember. A word card defines each technical term the first time it is said.

## What is here

| Path | What |
| --- | --- |
| `captures/<scenario>/` | `capture.json` holds every step: the prompt, the skill that loaded, cost and time, the final reply and verbatim excerpts. `NOTES.md` says what to look at. `artifacts/` holds the plans, wiki pages and diffs the sessions wrote. Raw transcripts are not committed. |
| `script/narration.json` | Narration for each scene. `{cue:name}` marks the word an animation waits for. `script/v2-draft.md` is the storyboard: what each scene shows and why, and what was cut from the first version. |
| `tts/` | `make_vo.py` voices the narration with Kokoro and writes `video/public/vo/manifest.json`: each scene's duration, cue times and word timings, which drive captions. `encode.sh` turns the WAVs into the committed MP3s. |
| `video/` | The Remotion project. `src/kit/` has the shared pieces (timing, scene frame, word card, habit header, takeaway). `src/scenes/v2/` has the scenes and `src/chapters.tsx` their order. `src/prompts.ts` lists the prompts the player page shows. |
| `video/player/` | An interactive page: a Remotion Player with a chapter rail, seeking, speed control and copyable prompts. |

## Update the video

Send feedback to the maintainers. To change a scene:

```sh
cd training/video && npm ci
# 1. Edit the scene in src/scenes/v2/ and/or its text in ../script/narration.json
# 2. Re-voice only the scenes whose text changed (needs ../tts/requirements.txt in a venv)
cd ../tts && python make_vo.py ../script/narration.json --out ../video/public/vo --only v2-h1 && sh encode.sh
# 3. Preview, then render
cd ../video && npx remotion studio
npx remotion render src/index.ts SkillsVideo out/skills-video.mp4 --codec=h264 --crf=20
# 4. Player page, built into dist/player
node player/build.mjs
```

Each scene's length follows its narration, so the timing and cues move with the text. Attach the new MP4 to a new `training-video-vN` release.

For the copy that plays inside the README, GitHub's free plan allows 10 MB. Encode it with `npx remotion ffmpeg -i out/skills-video.mp4 -vf scale=1280:720 -r 15 -c:v libx264 -crf 31 -preset veryslow -tune stillimage -c:a aac -ac 1 -b:a 40k -movflags +faststart out/readme-720p.mp4`. Then drag the file into a comment box on github.com without posting it, and put the `github.com/user-attachments/...` link it gives on its own line in the README.

New footage should come from a real run. Keep the prompt exactly as typed, and quote the output word for word. Record each step's cost and time. Keep failed runs in and label them. Rerun a step to get a nicer result only if you show both attempts.

## Honesty notes

- Each step ran once.
- The runs used the pack at `main` 7e376d1, before `deepen-prompt` was merged. `project-wiki` was copied from its branch.
- The build steps in the captures loaded `develop`, which was retired from the pack afterwards because it did no better than no skill. The video shows building as needing no skill and keeps the prompts as typed.
- A few labels on screen summarize what an excerpt means instead of quoting it, for example "Every program that asks for refunds must now send a new header". The excerpts in file and terminal cards are verbatim.
- The first version (18 minutes, one scenario per chapter) is on the [training-video-v1 release](https://github.com/capableguptadotcom/skills/releases/tag/training-video-v1) and in this folder's git history.
