"""Самопроверка готового ролика перед отправкой (требование автора 25.12.2026). Код 1 - не отдавать.

    .venv/bin/python scripts/check-reel.py out/ролик.mp4 [--words reels/x/cut.json] [--memes reels/x/memes.json]

По кадрам говорящей головы: ширина лица, высота глаз, скорость наезда, рывки на склейках; отдельно громкость.
Речь на повторы проверяет распознавание КАЖДОГО куска отдельно - это делает агент (MONTAGE_RULES, «Скрытые повторы»).
"""
import argparse, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np

MAX_FACE, MAX_EYES, MAX_JUMP, MAX_SHIFT = .54, .47, .09, 95   # доля ширины кадра, доля высоты, скачок размера, сдвиг в точках за 0,2 с
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--words"); ap.add_argument("--memes"); a = ap.parse_args()
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video], capture_output=True, text=True).stdout)
memes = [(m["start"] - .3, m["end"] + .3) for m in json.load(open(a.memes))] if a.memes else []


def part(k):
    t0, n = dur * k / 4, 4; c = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml"); R = []
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", str(t0), "-t", str(dur / 4), "-i", a.video, "-vf", "fps=5,scale=540:960", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    for i, f in enumerate(np.frombuffer(raw, np.uint8).reshape(-1, 960, 540)):
        t = t0 + i / 5
        if any(p <= t <= q for p, q in memes): continue
        q = c.detectMultiScale(f, 1.04, 6, minSize=(150, 150))
        if len(q): x, y, w, h = max(q, key=lambda z: z[2]); R.append((t, 2 * (x + w / 2), 2 * (y + h * .42), 2 * w))
    return R


with ThreadPoolExecutor(4) as ex: R = sorted(sum(ex.map(part, range(4)), []))
bad = []; T, X, Y, S = map(np.array, zip(*R)); med = lambda v, i: np.median(v[max(0, i - 2):i + 3])
print(f"лицо найдено на {len(R)} кадрах; ширина {np.median(S) / 1080:.0%} кадра (обычно), {np.percentile(S, 97) / 1080:.0%} (наибольшая); глаза на {np.median(Y) / 1920:.0%} высоты")
if np.percentile(S, 97) / 1080 > MAX_FACE: bad.append(f"лицо слишком крупное: {np.percentile(S, 97) / 1080:.0%} ширины, можно до {MAX_FACE:.0%}")
if np.percentile(Y, 97) / 1920 > MAX_EYES: bad.append(f"лицо сдвинуто вниз: глаза на {np.percentile(Y, 97) / 1920:.0%} высоты, можно до {MAX_EYES:.0%}")
for i in range(3, len(R) - 3):
    if T[i] - T[i - 1] > .45: continue
    p, q = np.median(S[i - 3:i]), np.median(S[i:i + 3]); d = np.hypot(np.median(X[i - 3:i]) - np.median(X[i:i + 3]), np.median(Y[i - 3:i]) - np.median(Y[i:i + 3]))
    if abs(q / p - 1) > MAX_JUMP: bad.append(f"{T[i]:.1f} с: размер лица прыгает на {q / p - 1:+.0%}")
    if d > MAX_SHIFT: bad.append(f"{T[i]:.1f} с: лицо прыгает на {d:.0f} точек")
s = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.video, "-vn", "-af", "loudnorm=print_format=summary", "-f", "null", "-"], capture_output=True, text=True).stderr
I, P = (float(re.search(k + r":\s+(-?[\d.]+)", s)[1]) for k in ("Input Integrated", "Input True Peak")); print(f"громкость {I} LUFS, пик {P} дБ")
if not -17.5 <= I <= -14.5 or P > -1: bad.append(f"громкость {I} LUFS, пик {P} дБ")
for b in bad: print("ОШИБКА,", b)
print("САМОПРОВЕРКА ПРОЙДЕНА" if not bad else "НЕ ОТДАВАТЬ"); sys.exit(1 if bad else 0)
