#!/bin/bash
# v3: основа с мемами, без рисунков, с планом камеры. Рисунки - композиция Zerkalo3 (ZerkaloReel, memes).
D=reels/zerkalo
.venv/bin/python scripts/import-video.py incoming/src/IMG_3740-smooth2.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --set "cameraPlan=$(cat $D/camera-v3.json)" --memes $D/memes.json --hook "если вам кажется, / что вас / *не любят*" --hook-until 2.1 --hook-replaces-captions
