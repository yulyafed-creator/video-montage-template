#!/bin/bash
# v2: яркость как в «Квантовых скачках» v4, но мягче: этот исходник автор просила не пересвечивать.
F=incoming/src/IMG_3740
[ -f $F.mp4 ] || exit 1
.venv/bin/python scripts/speed-up.py $F.mp4 $F-fast2.mp4 --speed 1.2 --eq "gamma=1.5:contrast=1.06:saturation=0.92"
ffmpeg -v error -y -i $F-fast2.mp4 -filter_complex "[0:v]curves=all='0/0 0.12/0.13 0.32/0.42 0.6/0.7 1/0.97',split[a][b];[a]crop=720:4:0:0,scale=720:104,gblur=8[t];[b]crop=720:1176:0:0[m];[t][m]vstack[v]" -map "[v]" -map 0:a -c:v libx264 -crf 14 -preset fast -pix_fmt yuv420p -c:a copy $F-smooth2.mp4
