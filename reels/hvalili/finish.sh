#!/bin/bash
# Буквы только в начале: второй проход рендерит кадры 0-164, остальное берётся из готовой основы
# bash reels/hvalili/finish.sh начало.mp4 выход.mp4
set -eu
ffmpeg -v error -y -i "$1" -i out/hvalili-base.mp4 -filter_complex "[0:v]trim=end_frame=165,setpts=PTS-STARTPTS[a];[1:v]trim=start_frame=165,setpts=PTS-STARTPTS[b];[a][b]concat=n=2:v=1[v]" -map "[v]" -map 1:a -r 30 -c:v libx264 -b:v 16M -maxrate 20M -bufsize 32M -preset veryfast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy -movflags +faststart out/hvalili-raw.mp4
.venv/bin/python scripts/sfx-mix.py out/hvalili-raw.mp4 reels/hvalili/sfx.json "$2"
