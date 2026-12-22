"""Ищет «м-м», «э-э» в голосе: ровный тянущийся звук на одной ноте, от 0,22 с.

    .venv/bin/python scripts/find-fillers.py видео.mp4 [keep.json]

Печатает отрезки в секундах исходника. С keep.json - только то, что осталось в монтаже.
Расшифровка такие звуки молча пропускает, поэтому проверять ими каждый ролик.
Находки прослушать или расшифровать отдельным куском: растянутая гласная похожа на «э-э».
"""
import json
import subprocess
import sys

import numpy as np

SR = 16000
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", sys.argv[1], "-vn", "-ac", "1", "-af", "highpass=f=80", "-ar", str(SR), "-f", "f32le", "-"],
                     capture_output=True, check=True).stdout
a = np.frombuffer(raw, np.float32)
step, size = 320, 1024
win = np.hanning(size)
S = np.array([abs(np.fft.rfft(a[i:i + size] * win)) for i in range(0, len(a) - size, step)])
level = 20 * np.log10(np.sqrt((S ** 2).sum(1)) + 1e-9)
L = np.log(S[:, :200] + 1e-6)
L = (L - L.mean(1, keepdims=True)) / L.std(1, keepdims=True)
same = np.array([0.0] + [float((L[i] * L[i - 1]).mean()) for i in range(1, len(L))])
loud = level > np.percentile(level, 95) - 30
keep = json.load(open(sys.argv[2])) if len(sys.argv) > 2 else None
n = 11
i = 0
while i < len(L) - n:
    j = i + n
    if loud[i:j].all() and np.ptp(level[i:j]) < 5 and same[i + 1:j].mean() > 0.86:
        while j < len(L) and loud[j] and abs(level[j] - np.median(level[i:j])) < 4 and same[j] > 0.8:
            j += 1
        s, e = i * step / SR, j * step / SR + 0.03
        if keep is None or any(min(e, k[1]) - max(s, k[0]) > 0.12 for k in keep):
            print(f"{s:.2f}-{e:.2f} ({e - s:.2f} с)")
        i = j
    else:
        i += 1
