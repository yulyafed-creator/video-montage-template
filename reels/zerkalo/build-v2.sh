#!/bin/bash
# v2: основа без рисунков, с планом камеры. Рисунки - композиция Zerkalo2 (ZerkaloReel).
D=reels/zerkalo
.venv/bin/python scripts/import-video.py incoming/src/IMG_3740-smooth2.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --set "cameraPlan=$(cat $D/camera-v2.json)" --hook "если вам кажется, / что вас / *не любят*" --hook-until 2.1 --hook-replaces-captions
