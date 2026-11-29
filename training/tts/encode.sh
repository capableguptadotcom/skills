#!/bin/sh
# Encode every narration wav to mp3 (mono, 96 kbps) with Remotion's bundled ffmpeg.
cd "$(dirname "$0")/../video" || exit 1
for f in public/vo/*.wav; do
  out="${f%.wav}.mp3"
  [ "$out" -nt "$f" ] && continue
  npx remotion ffmpeg -y -loglevel error -i "$f" -ac 1 -b:a 96k "$out"
done
