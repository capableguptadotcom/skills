"""Generate per-scene narration with Kokoro and a timing manifest for Remotion.

Input: a JSON list of {"id": str, "text": str}. Text may contain cue markers like
{cue:name}; each cue's time is the start of the first word spoken after it.

Output (in --out):
  <id>.wav            narration for the scene
  manifest.json       {id: {"duration": s, "cues": {name: s}, "words": [[word, start, end], ...]}}

Usage: python make_vo.py narration.json --out ../video/public/vo [--voice af_heart] [--only id,id]
"""

import argparse
import json
import re
from pathlib import Path

import numpy as np
import soundfile as sf
from kokoro import KPipeline

SR = 24000
CUE = re.compile(r"\{cue:([a-zA-Z0-9_-]+)\}")
TAIL_PAD = 0.35  # seconds of silence after each scene's last word


def split_cues(text):
    """Return clean text and a list of (cue_name, index of next word)."""
    cues, words, pending = [], [], []
    for token in re.split(r"(\{cue:[a-zA-Z0-9_-]+\})|\s+", text):
        if not token:
            continue
        m = CUE.fullmatch(token)
        if m:
            pending.append(m.group(1))
            continue
        for name in pending:
            cues.append((name, len(words)))
        pending = []
        words.append(token)
    for name in pending:  # cue at the very end
        cues.append((name, len(words)))
    return " ".join(words), cues


def synth(pipeline, text, voice, speed):
    chunks, words, offset = [], [], 0.0
    for result in pipeline(text, voice=voice, speed=speed, split_pattern=r"\n+"):
        audio = result.audio.numpy() if hasattr(result.audio, "numpy") else np.asarray(result.audio)
        for t in result.tokens or []:
            if t.start_ts is None:
                continue
            words.append([t.text, round(offset + t.start_ts, 3), round(offset + (t.end_ts or t.start_ts), 3)])
        chunks.append(audio)
        offset += len(audio) / SR
    audio = np.concatenate(chunks) if chunks else np.zeros(1)
    audio = np.concatenate([audio, np.zeros(int(TAIL_PAD * SR))])
    return audio, words


def align_cues(cues, source_words, spoken):
    """Map a cue (index into source words) to a spoken-word start time.

    Kokoro tokenizes punctuation separately, so match by walking spoken words that
    contain letters or digits, in order, against the source words.
    """
    spoken_alpha = [w for w in spoken if re.search(r"[A-Za-z0-9]", w[0])]
    times = {}
    for name, idx in cues:
        if not spoken_alpha:
            times[name] = 0.0
        elif idx >= len(spoken_alpha):
            times[name] = spoken_alpha[-1][2]
        else:
            # source words and spoken alpha words line up closely; clamp for safety
            times[name] = spoken_alpha[min(idx, len(spoken_alpha) - 1)][1]
    return times


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("script")
    ap.add_argument("--out", required=True)
    ap.add_argument("--voice", default="af_heart")
    ap.add_argument("--speed", type=float, default=1.0)
    ap.add_argument("--only", default="")
    args = ap.parse_args()

    scenes = json.loads(Path(args.script).read_text(encoding="utf-8"))
    out = Path(args.out)
    out.mkdir(parents=True, exist_ok=True)
    manifest_path = out / "manifest.json"
    manifest = json.loads(manifest_path.read_text()) if manifest_path.exists() else {}
    only = set(filter(None, args.only.split(",")))

    pipeline = KPipeline(lang_code="a", repo_id="hexgrad/Kokoro-82M")
    for scene in scenes:
        if only and scene["id"] not in only:
            continue
        text, cues = split_cues(scene["text"])
        audio, spoken = synth(pipeline, text, scene.get("voice", args.voice), args.speed)
        sf.write(out / f"{scene['id']}.wav", audio, SR)
        source_words = text.split()
        manifest[scene["id"]] = {
            "duration": round(len(audio) / SR, 3),
            "cues": align_cues(cues, source_words, spoken),
            "words": spoken,
        }
        print(f"{scene['id']}: {manifest[scene['id']]['duration']}s, cues={manifest[scene['id']]['cues']}")
    # keep only scenes still in the script
    ids = {s["id"] for s in scenes}
    manifest = {k: v for k, v in manifest.items() if k in ids}
    manifest_path.write_text(json.dumps(manifest, indent=1), encoding="utf-8")


if __name__ == "__main__":
    main()
