#!/bin/bash
# Вся сборка: bash reels/hvalili/build.sh рабочая-папка out/ролик.mp4   (кадр не сдвигается: ig-frame.sh здесь не нужен)
set -eu
D=reels/hvalili; W=$1; OUT=$2; mkdir -p "$W"
[ "${KEEP:-0}" = 1 ] || .venv/bin/python $D/prepare.py
.venv/bin/python scripts/import-video.py incoming/src/hvalili-cut.mp4 --transcript $D/words.json --keep $D/keep.json --set "cameraPlan=$(cat $D/camera.json)" --set cinematicLook=false --memes $D/memes.json --set 'captionShadow="0 2px 14px rgba(0,0,0,.62), 0 0 5px rgba(0,0,0,.45)"' | tee "$W/import.log"
ID=$(grep -o 'READY: .*' "$W/import.log" | cut -d' ' -f2)
BITRATE=24M bash scripts/render-reel.sh "$ID" out/hvalili-base.mp4 3
rm -rf public/projects/Hvalili/me
.venv/bin/python scripts/cut-person.py out/hvalili-base.mp4 public/projects/Hvalili/me --frames 0-$(.venv/bin/python -c "import json;print(json.load(open('$D/letters.json'))['behind'][0][1])")
.venv/bin/python $D/finish.py out/hvalili-base.mp4 "$OUT" "$W"
.venv/bin/python scripts/check-ig.py "$OUT" --base out/hvalili-base.mp4 --step 60
.venv/bin/python scripts/check-glitches.py "$OUT"
