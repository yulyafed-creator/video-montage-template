"""Переносит готовые маски ведущей (mask-XXXX.jpg) в кадр с запасом ig-frame.sh: python scripts/ig-masks.py старая/me новая/me"""
import sys
from pathlib import Path
import cv2, numpy as np
a, b = map(Path, sys.argv[1:3]); b.mkdir(parents=True, exist_ok=True); k = 978 / 1080
M = np.float32([[k, 0, 540 - 540 * k], [0, k, 219 - 156 * k]])
fs = sorted(a.glob("mask-*.jpg"))
for f in fs:
    m = cv2.imread(str(f), 0)
    cv2.imwrite(str(b / f.name), cv2.warpAffine(m, M, (1080, 1920), flags=cv2.INTER_AREA, borderMode=cv2.BORDER_REPLICATE), [cv2.IMWRITE_JPEG_QUALITY, 98])
print(len(fs), "масок")
