#!/bin/bash
# Основа без рисунков: bash reels/zerkalo/build.sh (рисунки - второй слой, см. README)
D=reels/zerkalo
.venv/bin/python scripts/import-video.py incoming/src/IMG_3740-smooth.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --hook "если вам кажется, / что вас / *не любят*" --hook-until 2.1 --hook-replaces-captions
