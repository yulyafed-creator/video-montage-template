#!/bin/bash
# v7: кадр с запасом на приближение Инстаграма (ig-frame.sh); основа без высветления и киношного затемнения, с мемами, без рисунков, с планом камеры. Рисунки - композиция Zerkalo7 (ZerkaloReel, memes, letters).
D=reels/zerkalo
.venv/bin/python scripts/import-video.py incoming/src/IMG_3740-ig.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --set "cameraPlan=$(cat $D/camera-v4.json)" --set cinematicLook=false --memes $D/memes.json --set 'captionShadow="0 0 20px rgba(0,0,0,.3)"'
