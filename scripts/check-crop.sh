#!/usr/bin/env bash
# Как готовый ролик 1080x1920 обрежет Инстаграм на высоком экране.
# Красная рамка - видимая ширина (x 51-1029), зелёная линия - низ шапки (y 240).
# Всё важное (карточки, мемы, текст) должно быть внутри рамки и ниже линии.
# bash scripts/check-crop.sh out/ролик.mp4 [шаг в кадрах, по умолчанию 75] [сколько секунд смотреть]
set -euo pipefail
in="$1"; step="${2:-75}"; name="$(basename "${in%.*}")"
limit=(); [ -n "${3:-}" ] && limit=(-t "$3")
mkdir -p out/check; rm -f "out/check/$name-crop-"*.png
ffmpeg -v error -y "${limit[@]}" -i "$in" -vf "select='not(mod(n,$step))',drawbox=x=51:y=0:w=978:h=1920:color=red:t=4,drawbox=x=0:y=240:w=1080:h=3:color=lime,scale=240:-1,tile=8x3" -fps_mode passthrough "out/check/$name-crop-%02d.png"
ls "out/check/$name-crop-"*.png
