"""Обязательная проверка перед выдачей: как ролик выглядит в Инстаграме на высоком телефоне.

    .venv/bin/python scripts/check-ig.py out/ролик.mp4 [--base out/основа.mp4] [--step 30]

Инстаграм растягивает 9:16 по высоте: видно x 51-1029, сверху шапка до y 240, справа внизу кнопки.
1. Лист out/check/<ролик>-ig.png: кадры ровно так, как их видно на телефоне, с шапкой и кнопками. Посмотреть глазами.
2. С --base (тот же ролик без рисунков и букв) программа ищет наложения во ВСЕХ кадрах: всё, что дольше
   0,4 с лежит вне x 105-975 или выше y 290, - ошибка, код выхода 1, ролик не отдавать. Пролёты короче - можно.
"""
import argparse, subprocess, sys
from pathlib import Path
import cv2
import numpy as np

ap = argparse.ArgumentParser(); ap.add_argument("video"); ap.add_argument("--base"); ap.add_argument("--step", type=int, default=30)
a = ap.parse_args(); W, H = 540, 960
L, R, T = 105 // 2, 975 // 2, 290 // 2


def frames(f, fmt="gray", ch=1):
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-i", f, "-vf", f"scale={W}:{H}", "-pix_fmt", fmt, "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    while len(b := p.stdout.read(W * H * ch)) == W * H * ch: yield np.frombuffer(b, np.uint8).reshape(H, W, ch)


tiles = []
for n, f in enumerate(frames(a.video, "bgr24", 3)):
    if n % a.step: continue
    v = f[:, 25:515].copy()                       # видимая ширина 978 из 1080
    cv2.line(v, (30, 100), (22, 107), (255, 255, 255), 2); cv2.line(v, (22, 107), (30, 114), (255, 255, 255), 2)
    cv2.putText(v, "Reels", (212, 114), cv2.FONT_HERSHEY_SIMPLEX, .7, (255, 255, 255), 2, cv2.LINE_AA)
    cv2.rectangle(v, (118, 18), (372, 60), (0, 0, 0), -1)
    for y in (605, 690, 750, 810, 865): cv2.circle(v, (452, y), 14, (255, 255, 255), 2)
    tiles.append(cv2.resize(v, (184, 360), interpolation=cv2.INTER_AREA))
cols = 13; tiles += [np.zeros_like(tiles[0])] * (-len(tiles) % cols)
sheet = Path("out/check") / (Path(a.video).stem + "-ig.png"); sheet.parent.mkdir(parents=True, exist_ok=True)
cv2.imwrite(str(sheet), np.vstack([np.hstack(tiles[i:i + cols]) for i in range(0, len(tiles), cols)])); print("Лист:", sheet)
if not a.base: print("Без --base проверен только вид: посмотреть лист"); sys.exit()

runs, cur, prev, box = [], {}, {}, [W, H, 0]
for n, (f, b) in enumerate(zip(frames(a.video), frames(a.base))):
    ink = cv2.morphologyEx((np.abs(f[..., 0].astype(int) - b[..., 0]) > 32).astype(np.uint8), cv2.MORPH_OPEN, np.ones((2, 2), np.uint8))
    ys, xs = np.nonzero(ink)
    if len(xs) > 60: box = [min(box[0], np.percentile(xs, 1)), min(box[1], np.percentile(ys, 1)), max(box[2], np.percentile(xs, 99))]
    for k, z in (("левый край", ink[:, :L]), ("правый край", ink[:, R:]), ("шапка", ink[:T])):
        if z.sum() > 12: cur.setdefault(k, [n, n])[1] = n
        elif k in cur: runs.append((k, *cur.pop(k)))
runs += [(k, *v) for k, v in cur.items()]
bad = [r for r in runs if r[2] - r[1] >= 12]
for k, x, y in bad: print(f"ОШИБКА, {k}: {x / 30:.2f}-{y / 30:.2f} с")
print(f"наложения занимают x {box[0] * 2:.0f}-{box[2] * 2:.0f}, верх y {box[1] * 2:.0f} (можно x 105-975, y от 290); коротких пролётов {len(runs) - len(bad)}")
print("ГРАНИЦА В ПОРЯДКЕ" if not bad else "НЕ ОТДАВАТЬ"); sys.exit(1 if bad else 0)
