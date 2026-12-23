#!/bin/bash
D=reels/zerkalo-short
.venv/bin/python $D/prepare.py
.venv/bin/python scripts/import-video.py incoming/src/IMG_3740-short.mp4 --transcript $D/words.json --keep $D/keep.json --set "cameraPlan=$(cat $D/camera.json)" --set cinematicLook=false --memes $D/memes.json --hook "если вам кажется, / что вас / *не любят*" --hook-until 1.333 --hook-replaces-captions --set 'captionShadow="0 0 20px rgba(0,0,0,.3)"'
