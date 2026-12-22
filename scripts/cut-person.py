"""Вырезает человека из фона покадрово: для «картинок за автором».

    .venv/bin/python scripts/cut-person.py кадр.mp4 папка --frames 0-141 --cuts 111

Нейросеть (BiRefNet lite, MIT, .models/birefnet/lite.onnx) считает каждый третий кадр,
между ними маска ведётся по движению. Склейки внутри отрезка указать в --cuts.
Пишет PNG с прозрачностью 0000.png, 0001.png ...
"""
import argparse
import subprocess
from pathlib import Path

import cv2
import numpy as np
import onnxruntime as ort

ap = argparse.ArgumentParser()
ap.add_argument("video"); ap.add_argument("out", type=Path)
ap.add_argument("--frames", default="0-141"); ap.add_argument("--cuts", default="")
ap.add_argument("--model", default=".models/birefnet/lite.onnx")
a = ap.parse_args()
first, last = map(int, a.frames.split("-"))
W, H = 1080, 1920
raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.video, "-an", "-vf", f"select=between(n\\,{first}\\,{last}),scale={W}:{H}", "-fps_mode", "passthrough",
                      "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
edges = [0] + [int(c) - first for c in a.cuts.split(",") if c] + [len(F)]
keys = sorted({k for s, e in zip(edges, edges[1:]) for k in [*range(s, e, 3), e - 1]})
opt = ort.SessionOptions(); opt.enable_cpu_mem_arena = False; opt.enable_mem_pattern = False  # иначе не хватает памяти
sess = ort.InferenceSession(a.model, opt, providers=["CPUExecutionProvider"]); inp = sess.get_inputs()[0].name
masks = {}
a.out.mkdir(parents=True, exist_ok=True)
for n, k in enumerate(keys):
    cache = a.out / f"mask-{k + first:04d}.jpg"  # готовое не пересчитывается
    if cache.exists():
        masks[k] = cv2.imread(str(cache), 0).astype(np.float32) / 255
        continue
    x = cv2.resize(F[k][:, :, ::-1], (1024, 1024), interpolation=cv2.INTER_AREA).astype(np.float32) / 255
    # тёмная съёмка: сети нужен свет, маска от этого точнее
    x = np.clip(x, 0, 1) ** 0.75
    x = ((x - [0.485, 0.456, 0.406]) / [0.229, 0.224, 0.225]).transpose(2, 0, 1)[None].astype(np.float32)
    o = sess.run(None, {inp: x})[-1][0, 0]
    if o.min() < 0 or o.max() > 1: o = 1 / (1 + np.exp(-o))
    masks[k] = cv2.resize(o.astype(np.float32), (W, H), interpolation=cv2.INTER_CUBIC).clip(0, 1)
    cv2.imwrite(str(cache), (masks[k] * 255).astype(np.uint8), [cv2.IMWRITE_JPEG_QUALITY, 98])
    print(n + 1, "/", len(keys), flush=True)
dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM)
sm = lambda i: cv2.cvtColor(cv2.resize(F[i], (W // 2, H // 2), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
def carry(i, k):
    f = cv2.resize(dis.calc(sm(i), sm(k), None), (W, H)) * 2
    return cv2.remap(masks[k], gx + f[..., 0], gy + f[..., 1], cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE)
for i in range(len(F)):
    if i in masks: m = masks[i]
    else:
        p = max(k for k in keys if k < i); q = min(k for k in keys if k > i)
        t = (i - p) / (q - p); m = carry(i, p) * (1 - t) + carry(i, q) * t
    m = np.clip((m - 0.12) / 0.8, 0, 1)
    cv2.imwrite(str(a.out / f"{i + first:04d}.png"), np.dstack([F[i], (m * 255).astype(np.uint8)]), [cv2.IMWRITE_PNG_COMPRESSION, 3])
print("готово", len(F))
