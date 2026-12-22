#!/bin/bash
# Сборка из корня проекта: bash reels/slozhnee/build.sh
D=reels/slozhnee
.venv/bin/python scripts/import-video.py incoming/src/IMG_3710-smooth.mp4 --transcript $D/words-fast.json --keep $D/keep-fast.json --memes $D/memes.json --inserts $D/inserts.json --hook "самое *сложное* / в материнстве / спустя 10 месяцев" --hook-until 4.7 --hook-replaces-captions
