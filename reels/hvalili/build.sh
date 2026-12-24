#!/bin/bash
set -eu
D=reels/hvalili
.venv/bin/python $D/prepare.py
MIRROR=1 bash scripts/ig-frame.sh incoming/src/hvalili-cut.mp4 incoming/src/hvalili-ig.mp4
.venv/bin/python scripts/import-video.py incoming/src/hvalili-ig.mp4 --transcript $D/words.json --keep $D/keep.json --set "cameraPlan=$(cat $D/camera.json)" --set cinematicLook=false --memes $D/memes.json --set 'captionShadow="0 2px 14px rgba(0,0,0,.62), 0 0 5px rgba(0,0,0,.45)"'
