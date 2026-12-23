#!/bin/bash
# v4: основа с мемами, без рисунков, с планом камеры. Рисунки - композиция Zerkalo4 (ZerkaloReel, memes, letters).
D=reels/zerkalo
.venv/bin/python scripts/import-video.py incoming/src/IMG_3740-smooth2.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --set "cameraPlan=$(cat $D/camera-v4.json)" --memes $D/memes.json --set 'captionShadow="0 0 20px rgba(0,0,0,.3)"'
