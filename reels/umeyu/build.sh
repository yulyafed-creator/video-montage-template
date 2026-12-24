#!/bin/bash
# Основа ролика: автор с запасом под Инстаграм, символы на весь кадр
set -eu
R=incoming/src/umeyu-raw.mp4; D=public/projects/Umeyu
read -r A B N < <(.venv/bin/python -c "import json;p=json.load(open('reels/umeyu/plan.json'));s=p['scenes'];print(s[1]['at'],s[-1]['at']-1,p['end'])")
[ "${KEEP:-0}" = 1 ] || .venv/bin/python reels/umeyu/prepare.py $R   # KEEP=1: символы уже собраны
MIRROR=1 bash scripts/ig-frame.sh $R $D/ig.mp4
ffmpeg -v error -y -i $D/ig.mp4 -i $R -f lavfi -i anullsrc=r=48000:cl=stereo -filter_complex "[0:v][1:v]overlay=enable='between(n,$A,$B)':format=yuv444,format=yuv420p[v]" -map "[v]" -map 2:a -frames:v $N -c:v libx264 -crf 9 -preset fast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a aac -shortest $D/base.mp4
rm $D/ig.mp4
