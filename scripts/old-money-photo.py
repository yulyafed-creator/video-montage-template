"""Фото под Old Money для каруселей и обложек: python scripts/old-money-photo.py фото выход.jpg [--dark .8] [--size 1080x1440] [--focus .5,.4] [--zoom 1]
Чуть темнее, приглушённые цвета, кремовые света, тёплые тени, виньетка, зерно. Лица не перерисовываются: только свет и цвет."""
import argparse
import cv2, numpy as np
from PIL import Image, ImageOps
ap = argparse.ArgumentParser(); ap.add_argument("src"); ap.add_argument("dst"); ap.add_argument("--dark", type=float, default=.8); ap.add_argument("--size", default="1080x1440")
ap.add_argument("--focus", default=".5,.5", help="центр кадра в долях фото"); ap.add_argument("--zoom", type=float, default=1); ap.add_argument("--grain", type=float, default=4.5); ap.add_argument("--sat", type=float, default=.72); a = ap.parse_args()
W, H = map(int, a.size.split("x")); fx, fy = map(float, a.focus.split(","))
im = ImageOps.exif_transpose(Image.open(a.src)).convert("RGB"); w, h = im.size
s = max(W / w, H / h) * a.zoom; cw, ch = min(w, W / s), min(h, H / s); x = max(0, min(fx * w - cw / 2, w - cw)); y = max(0, min(fy * h - ch / 2, h - ch))
if s > 1.3: print(f"ВНИМАНИЕ: фото мелкое, растянуто в {s:.2f} раза")
v = np.asarray(im.resize((W, H), Image.LANCZOS, box=(x, y, min(w, x + cw), min(h, y + ch)))).astype(np.float32) / 255
g = (v @ np.float32([.299, .587, .114]))[..., None]; v = g + (v - g) * a.sat
v = v ** (1 + (1 - a.dark) * 1.5) * (a.dark + .12)                                             # темнее, света не выбиваются
v = np.clip(v + .10 * (v - .42) * (1 - np.abs(2 * v - 1)), 0, 1)                                # чуть контраста в середине
c = np.interp; v = np.stack([c(v[..., 0], [0, .25, .5, .75, 1], [.030, .262, .518, .768, .975]), c(v[..., 1], [0, .25, .5, .75, 1], [.024, .240, .486, .735, .940]), c(v[..., 2], [0, .25, .5, .75, 1], [.020, .212, .440, .672, .865])], -1)
yy, xx = np.mgrid[0:H, 0:W]; r = np.hypot((xx - W / 2) / (W * .72), (yy - H * .47) / (H * .66)); v *= (1 - .42 * np.clip((r - .45) / .75, 0, 1) ** 1.6)[..., None]
n = cv2.GaussianBlur(np.random.default_rng(7).normal(0, 1, (H, W)).astype(np.float32), (0, 0), .7); n /= n.std(); l = v.mean(-1); v += (n * a.grain / 255 * (.55 + 1.3 * l * (1 - l) * 2))[..., None]
Image.fromarray((np.clip(v, 0, 1) * 255 + .5).astype(np.uint8)).save(a.dst, quality=95, subsampling=0)
