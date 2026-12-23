#!/bin/bash
D=reels/zerkalo-short
F=incoming/src/IMG_3740-calm
[ -f $F-ig.mp4 ] || { .venv/bin/python scripts/enhance.py incoming/src/IMG_3740.mp4 $F.mp4 --speed 1.05 --keep $D/enhance-keep.json && bash scripts/ig-frame.sh $F.mp4 $F-ig.mp4; }
.venv/bin/python $D/prepare.py
.venv/bin/python scripts/import-video.py incoming/src/IMG_3740-short.mp4 --transcript $D/words.json --keep $D/keep.json --set "cameraPlan=$(cat $D/camera.json)" --set cinematicLook=false --memes $D/memes.json --set 'captionShadow="0 0 20px rgba(0,0,0,.3)"'
