"""Светлая «журнальная» обработка портретов/кадров на руке.
python grade.py in.heic out.jpg [--crop top|center|bottom]
Серый фон -> тёплый светлый беж, мягкий подъём теней, чистая кожа, 4:5."""
import sys, numpy as np
from PIL import Image, ImageFilter, ImageOps
import pillow_heif
pillow_heif.register_heif_opener()

def grade(src, dst, crop="center", w=1620):
    im = ImageOps.exif_transpose(Image.open(src)).convert("RGB")
    W, H = im.size
    ch = int(W * 1.25)
    if ch < H:
        T = {"top": 0, "center": (H - ch) // 2, "bottom": H - ch}[crop]
        im = im.crop((0, T, W, T + ch))
    a = np.asarray(im).astype(np.float32) / 255
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    sat = a.max(2) - a.min(2)
    # Экспозиция: средняя яркость нейтралей -> ~0.80
    neutral = (sat < 0.06) & (lum > 0.3)
    nm = np.median(lum[neutral]) if neutral.sum() > 1000 else np.median(lum)
    g = np.clip(0.72 / max(nm, 0.2), 1.0, 1.25)
    a = 1 - (1 - a) ** g  # «экранное» осветление бережёт света
    # Тёплый тон для нейтральных (фон), кожа и камни почти не трогаются
    lum = a @ np.array([0.299, 0.587, 0.114], np.float32)
    sat = a.max(2) - a.min(2)
    wn = np.clip(1 - sat / 0.12, 0, 1)[..., None] * np.clip((lum - 0.25) / 0.4, 0, 1)[..., None]
    warm = np.array([1.02, 1.0, 0.965], np.float32)
    a = a * (1 + (warm - 1) * wn)
    # Лёгкий общий тёплый баланс и мягкая кривая
    a = a * np.array([1.01, 1.0, 0.985], np.float32)
    a = 0.02 + a * 0.975                          # приподнятые чёрные (матовость)
    a = a + 0.06 * (a - 0.5) * (1 - np.abs(2 * a - 1))  # S-кривая в середине
    l = a.mean(2, keepdims=True)
    a = l + (a - l) * 0.96
    out = Image.fromarray((np.clip(a, 0, 1) * 255).astype(np.uint8))
    out = out.resize((w, int(w * 1.25)), Image.LANCZOS)
    out = out.filter(ImageFilter.UnsharpMask(radius=1.6, percent=50, threshold=2))
    out.save(dst, quality=92, subsampling=0)

if __name__ == "__main__":
    c = sys.argv[sys.argv.index("--crop") + 1] if "--crop" in sys.argv else "center"
    grade(sys.argv[1], sys.argv[2], c)
