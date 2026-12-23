#!/bin/bash
# Сборка из корня проекта: bash reels/kvantovye/build-v3.sh
D=reels/kvantovye
python3 $D/story_v3.py
.venv/bin/python scripts/import-video.py incoming/src/IMG_3738-smooth2.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --inserts $D/inserts-v3.json --set "cameraPlan=$(cat $D/camera-v3.json)" --hook "квантовые скачки: / что это / *на самом деле*" --hook-until 3.25 --hook-replaces-captions
