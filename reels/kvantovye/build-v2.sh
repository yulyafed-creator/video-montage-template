#!/bin/bash
# Сборка из корня проекта: bash reels/kvantovye/build-v2.sh
D=reels/kvantovye
.venv/bin/python scripts/import-video.py incoming/src/IMG_3738-smooth2.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --inserts $D/inserts-v2.json --hook "квантовые скачки: / что это / *на самом деле*" --hook-until 3.25 --hook-replaces-captions
