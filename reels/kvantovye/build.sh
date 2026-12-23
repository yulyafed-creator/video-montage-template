#!/bin/bash
# Сборка из корня проекта: bash reels/kvantovye/build.sh
D=reels/kvantovye
python3 $D/doodles.py
.venv/bin/python scripts/import-video.py incoming/src/IMG_3738-smooth.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --inserts $D/inserts.json --hook "квантовые скачки: / что это / *на самом деле*" --hook-until 3.25 --hook-replaces-captions
