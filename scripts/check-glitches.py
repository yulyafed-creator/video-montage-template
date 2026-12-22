"""Ищет в готовом видео битые кадры рендера (тёмные плитки, вспышки на 1-6 кадров).

    .venv/bin/python scripts/check-glitches.py out/ролик.mp4 [ещё.mp4 ...]

Кадр подозрителен, если резко отличается от картинки и до, и после него, а сами
«до» и «после» похожи. Печатает номера кадров; код 1 - есть подозрительные.
"""
import subprocess
import sys
from concurrent.futures import ThreadPoolExecutor

import numpy as np


def find(path):
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "2", "-i", path, "-an", "-vf", "scale=54:96,format=gray", "-f", "rawvideo", "-"],
                         capture_output=True, check=True).stdout
    f = np.frombuffer(raw, np.uint8).reshape(-1, 96 * 54).astype(np.int16)
    bad = set()
    for run in range(1, 7):
        for i in range(1, len(f) - run):
            around = abs(f[i - 1] - f[i + run]).mean()
            inside = min(min(abs(f[k] - f[i - 1]).mean(), abs(f[k] - f[i + run]).mean()) for k in (i, i + run - 1))
            if inside > 6 and inside > 2.5 * around + 1:
                bad.update(range(i, i + run))
    return path, len(f), sorted(bad)


if __name__ == "__main__":
    broken = False
    with ThreadPoolExecutor(2) as pool:
        for path, total, bad in pool.map(find, sys.argv[1:]):
            broken |= bool(bad)
            print(f"{path}: {total} кадров, битых {len(bad)}" + (f": {bad[:60]}" if bad else ""))
    sys.exit(1 if broken else 0)
