"""Объёмные «плюшевые» буквы для плавающего заголовка: PNG каждой буквы в нескольких поворотах.

    .venv/bin/python scripts/plush-letters.py "ВАСНЕЛЮБЯТ?" папка --color D98C9A --size 420

Буква берётся из Montserrat Bold (OFL), скругляется, надувается по расстоянию до края и
освещается с ворсом. Файлы: <номер буквы в строке>-<поворот 00..28>.png, поворот -14..14 градусов,
рядом sizes.json. Показывает их компонент src/styles/author/PlushTitle.tsx.
"""
import argparse, json
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2
import numpy as np
from fontTools.ttLib import TTFont
from fontTools.pens.recordingPen import DecomposingRecordingPen

FONT = Path(__file__).resolve().parents[1] / "public/fonts/Montserrat-Bold.ttf"
SS = 2


def mask(ch, size, narrow):
    f = TTFont(FONT); gs = f.getGlyphSet(); name = f.getBestCmap()[ord(ch)]
    pen = DecomposingRecordingPen(gs); gs[name].draw(pen)
    k = size * SS / f["OS/2"].sCapHeight; pad = int(size * SS * 0.2)
    polys, cur = [], []
    top = int(size * SS * 0.42)   # запас сверху и снизу: точки Ё, хвосты Д и Ц
    q = lambda p: (p[0] * k * narrow + pad, size * SS - p[1] * k + top)
    for op, a in pen.value:
        if op == "moveTo": cur = [q(a[0])]
        elif op == "lineTo": cur.append(q(a[0]))
        elif op == "qCurveTo":
            pts = [q(p) for p in a]; p0 = cur[-1]
            for i, c in enumerate(pts[:-1]):
                e = pts[-1] if i == len(pts) - 2 else ((c[0] + pts[i + 1][0]) / 2, (c[1] + pts[i + 1][1]) / 2)
                cur += [((1 - t) ** 2 * p0[0] + 2 * t * (1 - t) * c[0] + t * t * e[0], (1 - t) ** 2 * p0[1] + 2 * t * (1 - t) * c[1] + t * t * e[1]) for t in np.linspace(0.08, 1, 12)]
                p0 = e
        elif op == "curveTo":
            p0, (c1, c2, e) = cur[-1], [q(p) for p in a]
            cur += [tuple((1 - t) ** 3 * p0[i] + 3 * t * (1 - t) ** 2 * c1[i] + 3 * t * t * (1 - t) * c2[i] + t ** 3 * e[i] for i in (0, 1)) for t in np.linspace(0.08, 1, 12)]
        elif op in ("closePath", "endPath"): polys.append(np.array(cur))
    w = int(max(p[:, 0].max() for p in polys) + pad); h = int(size * SS * 1.84)
    m = np.zeros((h, w), np.uint8)
    cv2.fillPoly(m, [np.round(p).astype(np.int32) for p in polys], 255)
    g = size * SS
    m = cv2.dilate(m, cv2.getStructuringElement(cv2.MORPH_ELLIPSE, (int(g * (0.03 if ch in "?!" else 0.09)) | 1,) * 2))
    m = cv2.GaussianBlur(m, (0, 0), g * (0.026 if ch in "?!" else 0.042))          # углы круглые, как у подушки
    return (m > 128).astype(np.uint8)


def letter(job):
    i, ch, out, color, size, narrow = job
    cv2.setNumThreads(1)
    m = mask(ch, size, narrow); h, w = m.shape; g = size * SS
    d = cv2.distanceTransform(m, cv2.DIST_L2, 5); r = min(d.max(), g * 0.17)
    x = np.clip(d / r, 0, 1); z = r * np.sqrt(1 - (1 - x) ** 2)
    z = cv2.GaussianBlur(z, (0, 0), g * 0.010) * (m > 0)
    rng = np.random.default_rng(7 + i)
    puff = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), g * 0.03); puff /= puff.std()
    fur = cv2.GaussianBlur(rng.standard_normal((h, w)).astype(np.float32), (0, 0), 1.9); fur /= fur.std()
    zz = z + puff * g * 0.0026 + fur * 0.5
    ny, nx = np.gradient(-zz); nz = np.ones_like(nx); n = np.sqrt(nx ** 2 + ny ** 2 + 1); nx, ny, nz = nx / n, ny / n, nz / n
    base = np.array([int(color[k:k + 2], 16) for k in (4, 2, 0)], np.float32) / 255
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32); cx = w / 2
    sizes = None
    for a in range(29):
        t = np.radians(a - 14)
        # поворот вокруг вертикали: поверхность сдвигается по глубине
        sx = cx + (xx - cx) * np.cos(t) + z * np.sin(t)
        rnx, rnz = nx * np.cos(t) + nz * np.sin(t), nz * np.cos(t) - nx * np.sin(t)
        L = np.array([-0.45, -0.62, 0.64]); L /= np.linalg.norm(L)
        diff = np.clip(rnx * L[0] + ny * L[1] + rnz * L[2], 0, 1)
        H = L + [0, 0, 1]; H /= np.linalg.norm(H)
        spec = np.clip(rnx * H[0] + ny * H[1] + rnz * H[2], 0, 1) ** 22
        rim = (1 - np.clip(rnz, 0, 1)) ** 2.2
        shade = 0.40 + 0.74 * diff
        col = base[None, None] * shade[..., None] + 0.13 * spec[..., None] + rim[..., None] * (base * 0.35 + 0.05)
        col *= (1 + 0.035 * fur)[..., None]
        # обратная выборка: где на повёрнутой картинке лежит исходная точка
        back_x = xx.copy()
        for _ in range(4):
            zs = cv2.remap(z.astype(np.float32), back_x, yy, cv2.INTER_LINEAR)
            back_x = (cx + (xx - cx - zs * np.sin(t)) / np.cos(t)).astype(np.float32)
        c = cv2.remap(col.astype(np.float32), back_x, yy, cv2.INTER_LINEAR)
        al = cv2.remap(cv2.GaussianBlur(m.astype(np.float32), (0, 0), 1.6), back_x, yy, cv2.INTER_LINEAR)
        al = np.clip((al - 0.25) * 2 + 0.05 * cv2.remap(fur, back_x, yy, cv2.INTER_LINEAR), 0, 1)
        img = np.dstack([np.clip(c, 0, 1), al]) * 255
        img = cv2.resize(img, (w // SS, h // SS), interpolation=cv2.INTER_AREA)
        cv2.imwrite(str(out / f"{i:02d}-{a:02d}.png"), img.astype(np.uint8))
        sizes = [w // SS, h // SS]
    return sizes


if __name__ == "__main__":
    ap = argparse.ArgumentParser(); ap.add_argument("text"); ap.add_argument("out", type=Path)
    ap.add_argument("--color", default="D98C9A"); ap.add_argument("--size", type=int, default=260)
    ap.add_argument("--narrow", type=float, default=1.0, help="сжатие по ширине до надувания, чтобы слово поместилось")
    a = ap.parse_args(); a.text = a.text.replace(" ", ""); a.out.mkdir(parents=True, exist_ok=True)  # пробелы задаёт gapAfter
    with ProcessPoolExecutor(3) as ex:
        s = list(ex.map(letter, [(i, c, a.out, a.color, a.size, a.narrow) for i, c in enumerate(a.text)]))
    (a.out / "sizes.json").write_text(json.dumps(s)); print(len(s), "букв", s[:3])
