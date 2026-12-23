#!/bin/bash
# v5: без высветления (автор 23.12.2026: «когда высветляешь, качество теряется, оставь тёмными»).
# Кадр собирается из пяти соседних сразу в 1080x1920, затем сдвиг вниз на 156 px.
F=incoming/src/IMG_3738
.venv/bin/python scripts/enhance.py $F.mp4 $F-hq.mp4 --speed 1.2 --keep reels/kvantovye/keep-fast.json
ffmpeg -v error -y -i $F-hq.mp4 -filter_complex "[0:v]split[a][b];[a]crop=1080:6:0:0,scale=1080:156,gblur=12[t];[b]crop=1080:1764:0:0[m];[t][m]vstack[v]" -map "[v]" -map 0:a -c:v libx264 -crf 9 -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy $F-hqs.mp4
