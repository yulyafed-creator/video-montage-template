"""Улучшение слабого исходника вместе с ускорением: каждый кадр собирается из пяти соседних.

    .venv/bin/python scripts/enhance.py вход.mp4 выход.mp4 --speed 1.2 --gamma 1.5 --contrast 1.06 --saturation 0.92 \
        --curve "0/0 0.12/0.13 0.32/0.42 0.6/0.7 1/0.97"
    ... --stills 5.5,28.2 папка    # проба: PNG нужных секунд исходника вместо ролика

Соседние кадры совмещаются по движению (DIS) сразу на сетке 1080x1920 и усредняются там, где
совпали: шум и следы сжатия уходят, субпиксельные сдвиги дают настоящие детали. Нейросети нет,
лицо не дорисовывается. Цвет считается в дробных числах, поэтому в тенях нет полос.
Голос ускоряется и чистится так же, как в speed-up.py.
"""
import argparse, json, os, subprocess, tempfile
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2
import numpy as np
from scipy.interpolate import CubicSpline

W, H, R = 1080, 1920, 2
SRC = (720, 1280)


def tone(rgb, a):
    if a.gamma == a.contrast == a.saturation == 1 and not a.curve: return np.clip(rgb, 0, 1).astype(np.float32)
    y = rgb @ np.array([.2126, .7152, .0722], np.float32)
    lim = (16 + 219 * y) / 255
    v = np.clip((lim - .5) * a.contrast + .5, 1e-4, 1) ** (1 / a.gamma)
    y2 = np.clip((v * 255 - 16) / 219, 0, 1)
    out = y2[..., None] + (rgb - y[..., None]) * a.saturation
    if a.curve:
        p = np.array([[float(q) for q in s.split("/")] for s in a.curve.split()])
        lut = np.clip(CubicSpline(p[:, 0], p[:, 1], bc_type="natural")(np.linspace(0, 1, 4096)), 0, 1).astype(np.float32)
        out = np.interp(np.clip(out, 0, 1), np.linspace(0, 1, 4096), lut).astype(np.float32)
    return np.clip(out, 0, 1).astype(np.float32)


def sharpen(rgb, amount):
    y = rgb @ np.array([.2126, .7152, .0722], np.float32)
    g = lambda s: cv2.GaussianBlur(y, (0, 0), s)
    fine, mid = y - g(1.3), g(1.3) - g(3.2)
    # ровную кожу не трогаем: резкость только там, где есть контур или пряди
    e = cv2.GaussianBlur(np.abs(y - g(2.5)), (0, 0), 2.0)
    m = np.clip((e - .0025) / .010, 0, 1); m = m * m * (3 - 2 * m)
    d = np.clip((1.5 * fine + .65 * mid) * m * amount, -.07, .07)
    return np.clip(rgb + d[..., None], 0, 1)


def build(frames, i, frac, dis, gx, gy, a):
    ref = frames[i]; gray = [None if f is None else cv2.cvtColor(f, cv2.COLOR_BGR2GRAY) for f in frames]
    s = SRC[0] / W; up = lambda f: cv2.resize(f, (W, H), interpolation=cv2.INTER_LINEAR)
    flow = {k: up(dis.calc(gray[i], gray[k], None)) for k in range(len(frames)) if k != i and frames[k] is not None}
    bx, by = (gx + .5) * s - .5, (gy + .5) * s - .5
    if frac and i + 1 in flow:
        # точка ролика лежит между кадрами: сдвигаемся по движению, а не смешиваем два кадра
        bx, by = bx - frac * flow[i + 1][..., 0], by - frac * flow[i + 1][..., 1]
    smp = lambda f, x, y, how=cv2.INTER_CUBIC: cv2.remap(f, x.astype(np.float32), y.astype(np.float32), how, borderMode=cv2.BORDER_REPLICATE).astype(np.float32) / 255
    soft = lambda x: cv2.blur(cv2.blur(x.mean(2), (5, 5)), (5, 5))
    base = smp(ref, bx, by, cv2.INTER_LANCZOS4); acc, ws = base.copy(), np.ones((H, W, 1), np.float32)
    lum = soft(base)
    for k, f in flow.items():
        x = smp(frames[k], bx + f[..., 0], by + f[..., 1])
        diff = np.abs(soft(x) - lum)
        w = np.exp(-(diff / .012) ** 2) * (.9 if abs(k - i) == 1 else .65)
        acc += x * w[..., None]; ws += w[..., None]
    return sharpen(tone((acc / ws)[..., ::-1], a), a.sharp)


def part(job):
    a, first, last, ratio, total, dst = job
    cv2.setNumThreads(1); w, h = SRC
    lo = max(0, int(first * ratio) - R)
    rd = subprocess.Popen(["ffmpeg", "-v", "quiet", "-threads", "1", "-i", a.src, "-an", "-vf", f"select=gte(n\\,{lo})", "-fps_mode", "passthrough", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "rgb48le", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv:sws_dither=ed,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709",
                           "-c:v", "libx264", "-threads", "1", "-preset", "veryfast", "-crf", "10", dst], stdin=subprocess.PIPE)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST)
    gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); buf, nxt = {}, lo
    for n in range(first, last):
        pos = n * ratio; c = int(pos); frac = pos - c
        while nxt <= min(total - 1, c + R + 1):
            raw = rd.stdout.read(w * h * 3)
            if len(raw) < w * h * 3: break
            buf[nxt] = np.frombuffer(raw, np.uint8).reshape(h, w, 3); nxt += 1
        for k in [k for k in buf if k < c - R]: del buf[k]
        if a.keep and not any(x * 30 - 3 <= n <= y * 30 + 3 for x, y in a.keep):
            wr.stdin.write((cv2.resize(buf[c], (W, H))[..., ::-1].astype("<u2") * 257).tobytes()); continue
        img = build([buf.get(k) for k in range(c - R, c + R + 1)], R, frac if frac > .02 else 0, dis, gx, gy, a)
        wr.stdin.write((img * 65535 + .5).astype("<u2").tobytes())
    wr.stdin.close(); wr.wait(); rd.kill()
    return dst


if __name__ == "__main__":
    p = argparse.ArgumentParser(); p.add_argument("src"); p.add_argument("dst")
    p.add_argument("--speed", type=float, default=1.2); p.add_argument("--gamma", type=float, default=1); p.add_argument("--contrast", type=float, default=1)
    p.add_argument("--saturation", type=float, default=1); p.add_argument("--curve", default=""); p.add_argument("--sharp", type=float, default=1); p.add_argument("--stills"); p.add_argument("--keep", help="keep-fast.json: улучшать только куски, которые войдут в ролик"); p.add_argument("--procs", type=int, default=4)
    a = p.parse_args()
    if a.keep: a.keep = json.loads(Path(a.keep).read_text())
    info = subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-count_packets", "-show_entries", "stream=nb_read_packets,width,height", "-of", "csv=p=0", a.src], capture_output=True, text=True).stdout.strip().strip(",").split(",")
    if tuple(map(int, info[:2])) != SRC: raise SystemExit("ждал исходник 720x1280, 30 к/с")
    total = int(info[2])
    if a.stills:
        dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32)); Path(a.dst).mkdir(parents=True, exist_ok=True)
        for s in a.stills.split(","):
            c = round(float(s) * 30); raw = subprocess.run(["ffmpeg", "-v", "error", "-i", a.src, "-vf", f"select=between(n\\,{c - R}\\,{c + R})", "-fps_mode", "passthrough", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], capture_output=True).stdout
            f = list(np.frombuffer(raw, np.uint8).reshape(-1, SRC[1], SRC[0], 3))
            cv2.imwrite(f"{a.dst}/{s}.png", (build(f, R, .4, dis, gx, gy, a)[..., ::-1] * 255 + .5).astype(np.uint8))
        raise SystemExit
    n = int((total - 1) / a.speed) + 1; k = a.procs * 3; cuts = [n * i // k for i in range(k + 1)]
    with tempfile.TemporaryDirectory(dir=Path(a.dst).parent) as d:
        with ProcessPoolExecutor(a.procs) as ex:
            files = list(ex.map(part, [(a, cuts[i], cuts[i + 1], a.speed, total, f"{d}/{i:02d}.mp4") for i in range(k)]))
        Path(f"{d}/l.txt").write_text("".join(f"file '{f}'\n" for f in map(os.path.abspath, files)))
        subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", f"{d}/l.txt", "-i", a.src, "-map", "0:v", "-map", "1:a", "-c:v", "copy",
                        "-af", f"highpass=f=80,afftdn=nr=12:nf=-45:tn=1,atempo={a.speed}", "-c:a", "aac", "-b:a", "256k", a.dst], check=True)
    print(a.dst, n, "кадров")
