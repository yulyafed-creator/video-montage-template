"""Каталожная обработка фото браслета на белом фоне.

python catalog.py <in.heic|jpg> <out.jpg> [--bg 236,231,223] [--fill 0.66]
(--fill — доля ширины кадра под браслет; 0.66 для сетки/каталога, 0.5 для обложек с текстом)

1) находит браслет (только для кадрирования), 2) глобальная коррекция всего кадра:
баланс белого по фону, лёгкий тёплый тон, экспозиция <= +6%, мягкая кривая —
камни не меняют цвет и рисунок, 3) кадр по центру браслета без достройки полей, 4) лёгкая резкость.
"""
import sys
import numpy as np
from PIL import Image, ImageFilter
import pillow_heif

pillow_heif.register_heif_opener()


def largest_box(mask):
    from collections import deque
    s = mask[::8, ::8]
    H, W = s.shape
    lab = np.zeros(s.shape, int)
    best, bid, cur = 0, 0, 0
    for y in range(H):
        for x in range(W):
            if s[y, x] and not lab[y, x]:
                cur += 1
                q = deque([(y, x)])
                lab[y, x] = cur
                n = 0
                while q:
                    yy, xx = q.popleft()
                    n += 1
                    for dy, dx in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                        ny, nx = yy + dy, xx + dx
                        if 0 <= ny < H and 0 <= nx < W and s[ny, nx] and not lab[ny, nx]:
                            lab[ny, nx] = cur
                            q.append((ny, nx))
                if n > best:
                    best, bid = n, cur
    ys, xs = np.where(lab == bid)
    return xs.min() * 8, xs.max() * 8 + 8, ys.min() * 8, ys.max() * 8 + 8


def process(src, dst, bg_target=(236, 231, 223), out_w=2160, fill=0.66, aspect=1.25):
    im = Image.open(src).convert("RGB")
    W, H = im.size
    a = np.asarray(im).astype(np.float32)
    # Оценка фона: max-фильтр стирает тёмные бусины, блюр сглаживает.
    small = im.resize((W // 8, H // 8))
    bgs = small.filter(ImageFilter.MaxFilter(11)).filter(ImageFilter.GaussianBlur(8))
    bg = np.asarray(bgs.resize((W, H), Image.BILINEAR)).astype(np.float32)
    dl = bg.mean(2) - a.mean(2)
    ca = a - a.mean(2, keepdims=True)
    cb = bg - bg.mean(2, keepdims=True)
    dc = np.sqrt(((ca - cb) ** 2).sum(2))
    obj = (dl > 45) | (dc > 22)
    # Светлые камни (розовый кварц, лунный камень) почти не темнее фона:
    # для поиска кадра берём более мягкий порог и склеиваем соседние бусины.
    det = (dl > 28) | (dc > 11)
    dm = Image.fromarray((det * 255).astype(np.uint8)).resize((W // 4, H // 4), Image.BOX)
    dm = dm.point(lambda v: 255 if v > 100 else 0).filter(ImageFilter.MinFilter(3)).filter(ImageFilter.MaxFilter(11))
    dm = dm.resize((W, H), Image.NEAREST)
    x0, x1, y0, y1 = largest_box(np.asarray(dm) > 0)
    x0, x1, y0, y1 = x0 + 16, x1 - 16, y0 + 16, y1 - 16
    # Цветокоррекция — ОДИНАКОВАЯ для всего кадра (без масок и попиксельного
    # выравнивания фона): камни сохраняют свой цвет, прозрачность и рисунок.
    lum = a.mean(2)
    sat = a.max(2) - a.min(2)
    bgpx = a[(lum > np.percentile(lum, 60)) & (sat < 25)]
    ref = np.median(bgpx, axis=0)
    wb = ref.mean() / ref                      # нейтрализуем оттенок фона
    warm = np.array(bg_target, np.float32) / np.mean(bg_target)
    gain = wb * warm                           # лёгкий тёплый тон
    expo = min(1.06, max(1.0, 228.0 / ref.mean()))  # подтянуть фон, но не выбелить
    p = np.clip(a * gain * expo / 255.0, 0, 1)
    p = p + 0.04 * (p - 0.5) * (1 - np.abs(2 * p - 1))   # очень мягкая S-кривая
    out = np.clip(p * 255, 0, 255).astype(np.uint8)
    img = Image.fromarray(out)

    # 2. Кадр: ширина браслета = fill от кадра. Поля НЕ достраиваем:
    # если кадр не помещается, он ужимается до размеров фото.
    bw = x1 - x0
    cw = bw / fill
    ch = cw * aspect
    k = min(1.0, W / cw, H / ch)
    cw, ch = cw * k, ch * k
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 - ch * 0.04
    L = int(np.clip(cx - cw / 2, 0, W - cw))
    T = int(np.clip(cy - ch / 2, 0, H - ch))
    img = img.crop((L, T, L + int(cw), T + int(ch)))
    img = img.resize((out_w, int(out_w * aspect)), Image.LANCZOS)
    img = img.filter(ImageFilter.UnsharpMask(radius=1.5, percent=40, threshold=3))
    img.save(dst, quality=93, subsampling=0)
    return (x0, x1, y0, y1)


if __name__ == "__main__":
    args = sys.argv[1:]
    bg = (236, 231, 223)
    if "--bg" in args:
        bg = tuple(int(v) for v in args[args.index("--bg") + 1].split(","))
    fill = float(args[args.index("--fill") + 1]) if "--fill" in args else 0.66
    aspect = float(args[args.index("--aspect") + 1]) if "--aspect" in args else 1.25
    print(process(args[0], args[1], bg, fill=fill, aspect=aspect))
