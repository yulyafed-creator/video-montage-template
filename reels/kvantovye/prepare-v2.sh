#!/bin/bash
# v2: лицо высветлено умеренно (автор 23.12.2026). Ускорение и сдвиг кадра вниз (запас сверху под рисунки и шапку Инстаграма).
F=incoming/src/IMG_3738
.venv/bin/python scripts/speed-up.py $F.mp4 $F-fast2.mp4 --speed 1.2 --eq "gamma=1.4:contrast=1.05:saturation=0.93"
ffmpeg -v error -y -i $F-fast2.mp4 -filter_complex "[0:v]split[a][b];[a]crop=720:4:0:0,scale=720:104,gblur=8[t];[b]crop=720:1176:0:0[m];[t][m]vstack[v]" -map "[v]" -map 0:a -c:v libx264 -crf 15 -preset fast -pix_fmt yuv420p -c:a copy $F-smooth2.mp4
