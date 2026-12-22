"""Плавное ускорение исходника: видео без рывков, голос без изменения тона.

    .venv/bin/python scripts/speed-up.py вход.mp4 выход.mp4 --speed 1.2 --eq "gamma=1.2:contrast=1.06"

Обычное `setpts=PTS/1.2 -r 30` выбрасывает каждый шестой кадр - движение дёргается
(автор заметила 22.12.2026). Здесь каждый кадр выхода строится ровно в своём моменте
времени между двумя соседними кадрами исходника по оптическому потоку.
Нужны numpy и opencv-python-headless. Исходник - постоянная частота кадров.
"""
import argparse
import json
import math
import os
import subprocess
import tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path

import cv2
import numpy as np


def probe(path):
    out = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries",
                          "stream=width,height,r_frame_rate,nb_read_packets:stream_side_data=rotation", "-of", "json", str(path)],
                         capture_output=True, text=True, check=True).stdout
    s = json.loads(out)["streams"][0]
    n, d = map(int, s["r_frame_rate"].split("/"))
    w, h = s["width"], s["height"]
    if any(abs(int(x.get("rotation", 0))) % 180 == 90 for x in s.get("side_data_list", [])):
        w, h = h, w
    return w, h, n / d, int(s["nb_read_packets"])


def part(job):
    src, dst, w, h, fps, total, ratio, first, last, eq = job
    cv2.setNumThreads(1)
    base = int(first * ratio)
    size = w * h * 3 // 2
    # Отбор по номеру кадра, а не по времени: у телефона метки чуть плывут, и на стыке частей кадр повторялся.
    reader = subprocess.Popen(["ffmpeg", "-v", "quiet", "-threads", "1", "-i", src, "-an", "-vf", f"select=gte(n\\,{base})",
                               "-fps_mode", "passthrough", "-pix_fmt", "yuv420p", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    vf = ["-vf", f"eq={eq}"] if eq else []
    writer = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "yuv420p", "-s", f"{w}x{h}", "-r", "30", "-i", "-",
                               *vf, "-c:v", "libx264", "-threads", "1", "-preset", "fast", "-crf", "16", "-pix_fmt", "yuv420p", dst], stdin=subprocess.PIPE)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    gx, gy = np.meshgrid(np.arange(w, dtype=np.float32), np.arange(h, dtype=np.float32))
    cx, cy = gx[: h // 2, : w // 2], gy[: h // 2, : w // 2]

    def read():
        raw = reader.stdout.read(size)
        if len(raw) < size:
            return None
        a = np.frombuffer(raw, np.uint8)
        q = w * h // 4
        return a[: w * h].reshape(h, w), a[w * h: w * h + q].reshape(h // 2, w // 2), a[w * h + q:].reshape(h // 2, w // 2)

    cur, nxt, index, flow = read(), read(), base, None
    for k in range(first, last):
        pos = k * ratio
        i, t = int(pos + 1e-6), max(0.0, pos - int(pos + 1e-6))
        while index < i:
            cur, nxt, index, flow = (nxt if nxt is not None else cur), read(), index + 1, None
        if t < 0.02 or nxt is None:
            planes = cur
        else:
            if flow is None:
                flow = dis.calc(cur[0], nxt[0], None)
                small = cv2.resize(flow, (w // 2, h // 2), interpolation=cv2.INTER_AREA) / 2
            planes = []
            for a, b, f, x, y in ((cur[0], nxt[0], flow, gx, gy), (cur[1], nxt[1], small, cx, cy), (cur[2], nxt[2], small, cx, cy)):
                p = cv2.remap(a, x - t * f[..., 0], y - t * f[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
                q = cv2.remap(b, x + (1 - t) * f[..., 0], y + (1 - t) * f[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
                planes.append(cv2.addWeighted(p, 1 - t, q, t, 0))
        for plane in planes:
            writer.stdin.write(plane.tobytes())
    writer.stdin.close()
    reader.stdout.close()
    reader.terminate()
    if writer.wait():
        raise RuntimeError(f"ffmpeg не собрал {dst}")
    return dst


def main():
    ap = argparse.ArgumentParser(description="Плавное ускорение видео с чисткой голоса")
    ap.add_argument("src")
    ap.add_argument("dst")
    ap.add_argument("--speed", type=float, default=1.2)
    ap.add_argument("--eq", default="", help="параметры фильтра eq для тёмной съёмки")
    ap.add_argument("--jobs", type=int, default=os.cpu_count() or 2)
    args = ap.parse_args()
    w, h, fps, total = probe(args.src)
    ratio = args.speed * fps / 30
    frames = math.floor((total - 1) / ratio) + 1
    edges = [round(frames * j / args.jobs) for j in range(args.jobs + 1)]
    with tempfile.TemporaryDirectory(dir=Path(args.dst).resolve().parent) as tmp:
        jobs = [(args.src, f"{tmp}/{j}.mp4", w, h, fps, total, ratio, edges[j], edges[j + 1], args.eq) for j in range(args.jobs)]
        with ProcessPoolExecutor(args.jobs) as pool:
            files = list(pool.map(part, jobs))
        listing = Path(tmp, "list.txt")
        listing.write_text("".join(f"file '{f}'\n" for f in files))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", str(listing), "-i", args.src, "-map", "0:v", "-map", "1:a:0",
                        "-c:v", "copy", "-af", f"highpass=f=80,afftdn=nr=12:nf=-45:tn=1,atempo={args.speed}", "-c:a", "aac", "-b:a", "192k",
                        "-movflags", "+faststart", args.dst], check=True)
    print(f"{args.dst}: {frames} кадров, {frames / 30:.2f} с")


if __name__ == "__main__":
    main()
