"""Самопроверка готового ролика перед отправкой (требование автора 25.12.2026). Код 1 - не отдавать.

    .venv/bin/python scripts/check-reel.py out/ролик.mp4 [--cuts reels/x/cuts.json] [--memes reels/x/memes.json]

Ширина лица и высота глаз по всему ролику; скачок размера и положения лица на каждой склейке (секунды из --cuts); громкость.
Речь на повторы проверяет распознавание КАЖДОГО куска отдельно - это делает агент (MONTAGE_RULES, «Скрытые повторы»).
"""
import argparse, json, re, subprocess, sys
from concurrent.futures import ThreadPoolExecutor
import cv2, numpy as np

MAX_FACE, MAX_EYES, MAX_JUMP, MAX_SHIFT = .54, .47, .08, 90   # доля ширины кадра, доля высоты, скачок размера, сдвиг в точках на склейке
ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--cuts"); ap.add_argument("--memes"); ap.add_argument("--raw-voice", action="store_true", help="звук оригинальный: громкость только показать"); a = ap.parse_args()
dur = float(subprocess.run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a.video], capture_output=True, text=True).stdout)
memes = [(m["start"] - .35, m["end"] + .35) for m in json.load(open(a.memes))] if a.memes else []
cuts = [c for c in json.load(open(a.cuts)) if not any(p <= c <= q for p, q in memes)] if a.cuts else []


def look(t0, sec, fps):
    """все найденные прямоугольники по кадрам; какой из них лицо, решается потом по обычному размеру"""
    c = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", f"{max(0, t0):.3f}", "-t", str(sec), "-i", a.video, "-vf", f"fps={fps},scale=540:960", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
    return [(t0 + i / fps, [(2 * (x + w / 2), 2 * (y + h * .42), 2 * w) for x, y, w, h in c.detectMultiScale(f, 1.03, 5, minSize=(150, 150))]) for i, f in enumerate(np.frombuffer(raw, np.uint8).reshape(-1, 960, 540))]


def jump(c):
    """сдвиг и размер лица между кадрами до и после склейки - по движению точек лица: детектор на наклонённой голове ошибается"""
    P = []
    for t in (c - .15, c + .12):
        raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", f"{t:.3f}", "-i", a.video, "-frames:v", "1", "-vf", "scale=432:768", "-f", "rawvideo", "-pix_fmt", "gray", "-"], capture_output=True).stdout
        P.append(np.frombuffer(raw, np.uint8).reshape(768, 432))
    fl = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM).calc(P[0], P[1], None)
    gy, gx = np.mgrid[215:385:4, 150:300:4]; p = np.stack([gx, gy], -1).reshape(-1, 2).astype(np.float32); q = p + fl[gy, gx].reshape(-1, 2)
    M, ok = cv2.estimateAffinePartial2D(p, q, method=cv2.RANSAC, ransacReprojThreshold=4)
    if M is None or ok.mean() < .3: return None
    m = M @ [225, 300, 1] - [225, 300]; return float(np.hypot(*m)) * 2.5, float(np.hypot(M[0, 0], M[1, 0])) - 1


with ThreadPoolExecutor(4) as ex:
    R = [r for p in ex.map(lambda k: look(dur * k / 8, dur / 8, 3), range(8)) for r in p if r[1] and not any(p <= r[0] <= q for p, q in memes)]
    C = list(ex.map(jump, cuts))
usual = np.median([min(b[2] for b in q) for _, q in R]); pick = lambda q: min(q, key=lambda b: abs(b[2] - usual))   # вся голова с волосами тоже бывает «лицом»
X, Y, S = map(np.array, zip(*[pick(q) for _, q in R])); bad, see = [], []; hi = np.percentile(S, 95)
print(f"лицо найдено на {len(R)} кадрах; ширина {np.median(S) / 1080:.0%} кадра, наибольшая {hi / 1080:.0%}; глаза на {np.median(Y) / 1920:.0%} высоты")
if hi / 1080 > MAX_FACE: bad.append(f"лицо слишком крупное: {hi / 1080:.0%} ширины, можно до {MAX_FACE:.0%}")
if np.percentile(Y, 95) / 1920 > MAX_EYES: bad.append(f"лицо сдвинуто вниз: глаза на {np.percentile(Y, 95) / 1920:.0%} высоты")
for c, r in zip(cuts, C):
    if r is None: see.append(f"склейка {c:.1f} с: кадры слишком разные, лицо не сопоставилось"); continue
    if abs(r[1]) > MAX_JUMP: see.append(f"склейка {c:.1f} с: размер лица прыгает на {r[1]:+.0%}")
    if r[0] > MAX_SHIFT: see.append(f"склейка {c:.1f} с: лицо прыгает на {r[0]:.0f} точек")
if cuts: print("сдвиг лица на склейках, точек:", " ".join(f"{r[0]:.0f}" if r else "?" for r in C))
s = subprocess.run(["ffmpeg", "-hide_banner", "-i", a.video, "-vn", "-af", "loudnorm=print_format=summary", "-f", "null", "-"], capture_output=True, text=True).stderr
I, P = (float(re.search(k + r":\s+(-?[\d.]+)", s)[1]) for k in ("Input Integrated", "Input True Peak")); print(f"склеек проверено {len(cuts)}; громкость {I} LUFS, пик {P} дБ")
if P > -1 or not a.raw_voice and not -17.5 <= I <= -14.5: bad.append(f"громкость {I} LUFS, пик {P} дБ")
for b in see: print("посмотреть глазами:", b)   # склейки прямые: это не ошибка
for b in bad: print("ОШИБКА,", b)
print("САМОПРОВЕРКА ПРОЙДЕНА" if not bad else "НЕ ОТДАВАТЬ"); sys.exit(1 if bad else 0)
