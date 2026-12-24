#!/bin/bash
# Кадр с запасом на приближение Инстаграма: bash scripts/ig-frame.sh вход-1080x1920.mp4 выход.mp4
# На высоких экранах видно только x 51-1029 (978 px из 1080). Поэтому съёмка уменьшается до 978 px
# и встаёт на x 51, y 219: на телефоне кадр выглядит как снят, без приближения. Поля по 51 px и верх -
# размытое продолжение картинки, видны только на экранах 9:16.
# То же преобразование для рисунков, букв и вырезки: x' = 540 + (x-540)*0.9056, y' = 219 + (y-156)*0.9056.
set -eu
MASK=$(mktemp --suffix .png); trap 'rm -f "$MASK"' EXIT
.venv/bin/python - "$MASK" <<'PY'
import sys, cv2, numpy as np
y, x = np.mgrid[0:1700, 0:978].astype(float)
a = np.clip(y / 60, 0, 1) * np.clip((x + 1) / 14, 0, 1) * np.clip((978 - x) / 14, 0, 1)   # мягкие швы
cv2.imwrite(sys.argv[1], (a * a * (3 - 2 * a) * 255).astype(np.uint8))
PY
# MIRROR=1: верх - зеркальное продолжение (листва, небо, потолок), а не размытые полосы
TOPF="[t0]crop=978:6:0:0,scale=1080:300,gblur=16,pad=1080:1920:0:0[bg]"
[ "${MIRROR:-0}" = 1 ] && TOPF="[t0]split[ta][tb];[ta]crop=978:219:0:0,vflip[tc];[tb]crop=978:81:0:0[td];[tc][td]vstack,scale=1080:300,gblur=2,pad=1080:1920:0:0[bg]"
ffmpeg -v error -y ${TEST:+-ss 8} -i "$1" -loop 1 -r 30 -i "$MASK" -filter_complex "\
[0:v]scale=978:1738:flags=lanczos,crop=978:1700:0:0,format=yuv444p,split=4[m0][t0][l0][r0];[1:v]format=gray[k];[m0][k]alphamerge[m];\
$TOPF;\
[l0]crop=70:1700:0:0,hflip,gblur=20[l];[r0]crop=70:1700:908:0,hflip,gblur=20[r];\
[bg][l]overlay=-5:260:format=yuv444[a];[a][r]overlay=1015:260:format=yuv444[b];[b][m]overlay=51:219:format=yuv444:shortest=1[v]" -map "[v]" -map 0:a? -c:v libx264 -crf 9 -preset fast -pix_fmt yuv420p -colorspace bt709 -color_primaries bt709 -color_trc bt709 -c:a copy ${TEST:+-t 0.2} "$2"
