"""Каталожная обработка фото браслета на белом фоне.

python catalog.py <in.heic|jpg> <out.jpg> [--bg 245,240,233] [--w 2160]

1) находит браслет (тёмнее/цветнее фона), 2) кадрирует 4:5 по центру браслета,
3) выравнивает фон (убирает виньетку и серый оттенок) и приводит его к тёплому
светлому тону, 4) мягкий контраст и насыщенность только на изделии, 5) резкость.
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


def process(src, dst, bg_target=(245, 240, 233), out_w=2160):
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
    dm = Image.fromarray((det * 255).astype(np.uint8)).filter(ImageFilter.MinFilter(5)).filter(ImageFilter.MaxFilter(41))
    x0, x1, y0, y1 = largest_box(np.asarray(dm) > 0)
    x0, x1, y0, y1 = x0 + 16, x1 - 16, y0 + 16, y1 - 16
    # Маска изделия (мягкая) — чтобы правки фона не трогали камни.
    m = Image.fromarray((obj * 255).astype(np.uint8)).filter(ImageFilter.MaxFilter(9)).filter(ImageFilter.GaussianBlur(6))
    mask = np.asarray(m).astype(np.float32)[..., None] / 255.0

    # 1. Выравнивание фона: делим на оценку фона и умножаем на целевой тон.
    target = np.array(bg_target, np.float32)
    flat = a / np.maximum(bg, 1) * target
    # Изделие: тот же баланс белого, но без «вытягивания» тёмных камней.
    gain = target / np.median(bg[bg.mean(2) > np.percentile(bg.mean(2), 40)], axis=0)
    prod = a * gain
    # Мягкая S-кривая и насыщенность только на изделии.
    p = np.clip(prod / 255.0, 0, 1)
    p = p + 0.10 * (p - 0.5) * (1 - np.abs(2 * p - 1))
    lum = p.mean(2, keepdims=True)
    p = lum + (p - lum) * 1.10
    prod = np.clip(p * 255, 0, 255)
    # Тень под браслетом сохраняем частично: на фоне — смесь выровненного и исходного.
    out = flat * (1 - mask) + prod * mask
    out = np.clip(out, 0, 255).astype(np.uint8)
    img = Image.fromarray(out)

    # 2. Кадр 4:5: браслет ~62% ширины кадра, по центру, чуть выше середины.
    bw, bh = x1 - x0, y1 - y0
    cw = max(bw / 0.62, bh / 0.62 * 0.8)
    ch = cw * 1.25
    cx, cy = (x0 + x1) / 2, (y0 + y1) / 2 + ch * 0.02
    L = int(np.clip(cx - cw / 2, 0, W - cw)) if cw < W else 0
    T = int(np.clip(cy - ch / 2, 0, H - ch)) if ch < H else 0
    cw, ch = min(cw, W), min(ch, H)
    img = img.crop((L, T, int(L + cw), int(T + ch)))
    img = img.resize((out_w, int(out_w * 1.25)), Image.LANCZOS)
    img = img.filter(ImageFilter.UnsharpMask(radius=2.2, percent=70, threshold=2))
    img.save(dst, quality=93, subsampling=0)
    return (x0, x1, y0, y1)


if __name__ == "__main__":
    args = sys.argv[1:]
    bg = (245, 240, 233)
    if "--bg" in args:
        bg = tuple(int(v) for v in args[args.index("--bg") + 1].split(","))
    print(process(args[0], args[1], bg))
