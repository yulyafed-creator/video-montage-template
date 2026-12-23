#!/bin/bash
# v4: основа = v1 по яркости (IMG_3738-smooth.mp4 из prepare.sh) + план камеры, без рисунков.
# Рисунки - второй слой, композиция KvantReel. Порядок шагов - README.
D=reels/kvantovye
.venv/bin/python scripts/import-video.py incoming/src/IMG_3738-smooth.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --set "cameraPlan=$(cat $D/camera-v4.json)" --hook "квантовые скачки: / что это / *на самом деле*" --hook-until 3.25 --hook-replaces-captions
