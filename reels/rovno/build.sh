#!/bin/bash
# bash reels/rovno/build.sh рабочая-папка out/ролик.mp4
set -eu
D=reels/rovno; W=$1; OUT=$2; mkdir -p "$W"; echo '[[0, 1, 0]]' > $D/camera.json
.venv/bin/python $D/prepare.py
bash scripts/old-money.sh incoming/src/rovno-cut.mp4 incoming/src/rovno-om.mp4
.venv/bin/python scripts/import-video.py incoming/src/rovno-om.mp4 --transcript $D/words.json --keep $D/keep.json --set "cameraPlan=$(cat $D/camera.json)" --set breatheDrift=0 | tee "$W/import.log"
ID=$(grep -o 'READY: .*' "$W/import.log" | cut -d' ' -f2)
BITRATE=24M bash scripts/render-reel.sh "$ID" out/rovno-base.mp4 3
.venv/bin/python reels/hvalili/finish.py out/rovno-base.mp4 "$OUT" "$W" rovno Rovno
.venv/bin/python scripts/check-reel.py "$OUT" --cuts $D/cuts.json --raw-voice & a=$!
.venv/bin/python scripts/check-ig.py "$OUT" --base out/rovno-base.mp4 --step 60 & b=$!
wait $a; wait $b
.venv/bin/python scripts/check-glitches.py "$OUT"
