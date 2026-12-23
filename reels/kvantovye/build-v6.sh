#!/bin/bash
# v6: кадр с запасом на приближение Инстаграма (ig-frame.sh); основа в родном тоне, с мемами и планом камеры, без рисунков и букв. Второй слой - композиция Kvant6.
D=reels/kvantovye
.venv/bin/python scripts/import-video.py incoming/src/IMG_3738-ig.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --set "cameraPlan=$(cat $D/camera-v4.json)" --set cinematicLook=false --memes $D/memes-v5.json --set 'captionShadow="0 0 20px rgba(0,0,0,.3)"'
