#!/bin/bash
# Рендер ролика частями: bash scripts/render-reel.sh <композиция> out/ролик.mp4
# Каждая часть - свой браузер в ОДИН поток: --concurrency больше 1 даёт битые кадры
# (тёмные плитки, 22.12.2026). После сборки - check-glitches.py; нашлись битые - рендер целиком.
set -eu
cd "$(dirname "$0")/.."
ID=$1; OUT=$2; PARTS=${3:-3}
BROWSER=${REMOTION_BROWSER_EXECUTABLE:-/opt/pw-browsers/chromium}
R="node node_modules/@remotion/cli/remotion-cli.js"
T=$(mktemp -d "$PWD/out/.render-XXXX"); trap 'rm -rf "$T"' EXIT
PY=.venv/bin/python
TOTAL=$($PY -c "import json,sys;e=json.load(open(f'public/projects/$ID/edit-map.json'))['kept'][-1];print(e['timelineFrame']+e['frames'])")
# В сборку идут только общие файлы и материалы этого ролика: вся public/projects - гигабайты копирования.
mkdir -p "$T/pub/projects"
for f in public/*; do [ "$f" = public/projects ] || cp -al "$f" "$T/pub/"; done
cp -al "public/projects/$ID" "$T/pub/projects/"
$R bundle src/index.ts --public-dir "$T/pub" --out-dir "$T/site" > "$T/bundle.log" 2>&1
# Кэш видео ограничен: по умолчанию каждый процесс берёт половину памяти, и три вместе падают.
COMMON="--concurrency=1 --offthreadvideo-cache-size-in-bytes=900000000 --timeout=120000 --browser-executable=$BROWSER"
VIDEO="--codec=h264 --video-bitrate=${BITRATE:-5M}"
pids=()
for ((i = 0; i < PARTS; i++)); do
  A=$((TOTAL * i / PARTS)); B=$((TOTAL * (i + 1) / PARTS - 1))
  $R render "$T/site" "$ID" "$T/$i.mp4" --muted --frames=$A-$B $VIDEO $COMMON > "$T/$i.log" 2>&1 & pids+=($!)
  echo "file '$T/$i.mp4'" >> "$T/list.txt"
done
ok=1; for p in "${pids[@]}"; do wait "$p" || ok=0; done
if [ $ok = 1 ]; then
  $R render "$T/site" "$ID" "$T/a.wav" --codec=wav $COMMON > "$T/a.log" 2>&1
  ffmpeg -v error -y -f concat -safe 0 -i "$T/list.txt" -i "$T/a.wav" -map 0:v -map 1:a -c:v copy -c:a aac -b:a 128k -movflags +faststart "$OUT"
  GOT=$(ffprobe -v error -select_streams v -count_packets -show_entries stream=nb_read_packets -of csv=p=0 "$OUT" | tr -d ,)
  if [ "$GOT" = "$TOTAL" ] && $PY scripts/check-glitches.py "$OUT"; then echo "ГОТОВО $OUT"; exit 0; fi
  echo "кадров $GOT из $TOTAL или есть битые"
else tail -n 3 "$T"/*.log; fi
echo "Рендер целиком в один поток"
$R render "$T/site" "$ID" "$OUT" $VIDEO --audio-codec=aac --audio-bitrate=128k $COMMON > "$T/full.log" 2>&1
$PY scripts/check-glitches.py "$OUT" && echo "ГОТОВО $OUT"
