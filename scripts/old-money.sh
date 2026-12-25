#!/bin/bash
# Киношный вид «Old Money»: bash scripts/old-money.sh вход.mp4 выход.mp4 [секунд]
# Приглушённые цвета, кремовые света, чуть контраста, мягкая виньетка, еле заметное зерно плёнки.
# Делается на съёмке ДО субтитров и заголовков, чтобы текст и мемы оставались чистыми.
set -eu
G=${GRAIN:-30}   # сила зерна: 0 - нет, 30 - еле видно, 60 - заметно
M=$(mktemp --suffix .png); trap 'rm -f "$M"' EXIT
.venv/bin/python - "$M" <<'PY'
import sys, cv2, numpy as np
y, x = np.mgrid[0:1920, 0:1080].astype(float)
r = np.hypot((x - 540) / 760, (y - 860) / 1230)          # центр на лице, края без резкой границы
v = 1 - .34 * np.clip((r - .42) / .75, 0, 1) ** 1.7
cv2.imwrite(sys.argv[1], np.clip(v * 255 + np.random.default_rng(1).uniform(-.5, .5, v.shape), 0, 255).astype(np.uint8))
PY
ffmpeg -v error -y ${3:+-t $3} -i "$1" -loop 1 -r 30 -i "$M" -f lavfi -i "color=c=gray:s=720x1280:r=30,format=gray,noise=c0s=$G:c0f=t+u,gblur=0.45,scale=1080:1920:flags=bicubic,format=yuv420p" -filter_complex "\
[0:v]format=gbrp,eq=contrast=1.07:saturation=0.88,format=gbrp,\
curves=r='0/0.028 0.25/0.25 0.5/0.505 0.75/0.765 1/0.98':g='0/0.024 0.25/0.24 0.5/0.487 0.75/0.742 1/0.958':b='0/0.026 0.25/0.24 0.5/0.478 0.75/0.722 1/0.922'[c];\
[1:v]format=gbrp[m];[c][m]blend=all_mode=multiply:shortest=1,format=yuv420p[v];\
[v][2:v]blend=c0_mode=softlight:c1_mode=normal:c1_opacity=1:c2_mode=normal:c2_opacity=1:shortest=1,scale=out_color_matrix=bt709:out_range=tv,format=yuv420p[o]" \
-map "[o]" -map 0:a? -c:v libx264 -crf 11 -preset veryfast -colorspace bt709 -color_primaries bt709 -color_trc bt709 -color_range tv -c:a copy "$2"
