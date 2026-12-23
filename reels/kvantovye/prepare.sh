#!/bin/bash
# Ускорение, высветление лица в тени и сдвиг кадра вниз (запас сверху под рисунки и шапку Инстаграма).
F=incoming/src/IMG_3738
.venv/bin/python scripts/speed-up.py $F.mp4 $F-fast.mp4 --speed 1.2 --eq "gamma=1.5:contrast=1.08:saturation=0.92"
ffmpeg -v error -y -i $F-fast.mp4 -filter_complex "[0:v]curves=all='0/0 0.12/0.13 0.32/0.44 0.6/0.72 1/0.97',split[a][b];[a]crop=720:4:0:0,scale=720:104,gblur=8[t];[b]crop=720:1176:0:0[m];[t][m]vstack[v]" -map "[v]" -map 0:a -c:v libx264 -crf 15 -preset fast -pix_fmt yuv420p -c:a copy $F-smooth.mp4
