#!/bin/bash
# Вся сборка: bash reels/hvalili/build.sh рабочая-папка out/ролик.mp4   (кадр не сдвигается: ig-frame.sh здесь не нужен)
set -eu
D=reels/hvalili; W=$1; OUT=$2; mkdir -p "$W"
[ "${KEEP:-0}" = 1 ] || .venv/bin/python $D/prepare.py
[ "${GRADED:-0}" = 1 ] || bash scripts/old-money.sh incoming/src/hvalili-cut.mp4 incoming/src/hvalili-om.mp4   # цвет, виньетка, зерно - до субтитров
.venv/bin/python scripts/import-video.py incoming/src/hvalili-om.mp4 --transcript $D/words.json --keep $D/keep.json --set "cameraPlan=$(cat $D/camera.json)" --set breatheDrift=0 --memes $D/memes.json | tee "$W/import.log"
ID=$(grep -o 'READY: .*' "$W/import.log" | cut -d' ' -f2)
BITRATE=24M bash scripts/render-reel.sh "$ID" out/hvalili-base.mp4 3
.venv/bin/python $D/finish.py out/hvalili-base.mp4 "$OUT" "$W"
.venv/bin/python scripts/check-reel.py "$OUT" --cuts $D/cuts.json --memes $D/memes.json --raw-voice
.venv/bin/python scripts/check-ig.py "$OUT" --base out/hvalili-base.mp4 --step 60
.venv/bin/python scripts/check-glitches.py "$OUT"
