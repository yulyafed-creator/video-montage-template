"""Тихие звуки монтажа под голос: синтез, без чужих записей.

    .venv/bin/python scripts/sfx-mix.py ролик.mp4 события.json выход.mp4

События: [{"t": 1.2, "kind": "whoosh", "gain": 1}]. Виды: riser, whoosh, pop, tick, thud, chime, spring, shutter, key, pen.
Громкость (рекомендации автора 23.12.2026): эффекты ~10%, нарастание в начале ~15% от полной.
Видео не перекодируется, голос не меняется.
"""
import json, subprocess, sys, tempfile
from pathlib import Path
import numpy as np
from scipy.signal import butter, sosfilt

R = 48000
rng = np.random.default_rng(3)
T = lambda s: np.arange(int(s * R)) / R
band = lambda x, a, b: sosfilt(butter(2, [a, b], "band", fs=R, output="sos"), x)


def sweep_noise(s, f0, f1, env):
    n = len(T(s)); x = rng.standard_normal(n + 4096); out = np.zeros(n); hop = 512; win = np.hanning(1024)
    for i in range(0, n, hop):
        f = f0 * (f1 / f0) ** (i / n); g = band(x[i:i + 1024], f * 0.7, min(f * 1.5, 20000)) * win
        e = min(n, i + 1024); out[i:e] += g[:e - i]
    return out * env


def make(kind):
    if kind == "riser":
        t = T(1.05); u = t / 1.05; f = 170 * 2 ** (1.6 * u)
        x = sweep_noise(1.05, 300, 5200, u ** 2.2); x /= abs(x).max()
        tone = np.sin(2 * np.pi * np.cumsum(f) / R) * u ** 2 * 0.35
        return (x + tone) * np.minimum(1, (1.05 - t) / 0.04)
    if kind == "whoosh":
        t = T(0.42); return sweep_noise(0.42, 500, 2600, np.sin(np.pi * t / 0.42) ** 2)
    if kind == "pop":
        t = T(0.12); return np.sin(2 * np.pi * np.cumsum(620 - 2600 * t) / R) * np.exp(-t * 38) * np.minimum(1, t / 0.003)
    if kind == "tick":
        t = T(0.06); return (np.sin(2 * np.pi * 2300 * t) * 0.6 + band(rng.standard_normal(len(t)), 2500, 7000) * 0.5) * np.exp(-t * 95) * np.minimum(1, t / 0.001)
    if kind == "thud":
        t = T(0.3); return np.sin(2 * np.pi * np.cumsum(120 * np.exp(-t * 7) + 48) / R) * np.exp(-t * 14) * np.minimum(1, t / 0.004)
    if kind == "chime":
        t = T(0.9); return sum(np.sin(2 * np.pi * f * t) * a * np.exp(-t * d) for f, a, d in ((1318, 1, 5), (1975, .55, 6.5), (2637, .3, 9))) * np.minimum(1, t / 0.004)
    if kind == "spring":
        t = T(0.3); return np.sin(2 * np.pi * np.cumsum(330 + 110 * np.sin(2 * np.pi * 19 * t)) / R) * np.exp(-t * 11) * np.minimum(1, t / 0.004)
    if kind == "shutter":   # затвор плёночной камеры: два сухих щелчка и мягкий корпус
        t = T(0.2); x = np.zeros(len(t))
        for at, a, lo, hi in ((0, 1, 1400, 6500), (.062, .75, 900, 4800)):
            i = int(at * R); u = t[:len(t) - i]; x[i:] += a * band(rng.standard_normal(len(u)), lo, hi) * np.exp(-u * 150) + a * .5 * np.sin(2 * np.pi * 210 * u) * np.exp(-u * 60)
        return x * np.minimum(1, t / 0.0008)
    if kind == "key":   # мягкая клавиша печатной машинки
        t = T(0.07); return (band(rng.standard_normal(len(t)), 1100, 4200) * np.exp(-t * 170) + .55 * np.sin(2 * np.pi * 330 * t) * np.exp(-t * 85)) * np.minimum(1, t / 0.0008)
    if kind == "pen":   # перо по бумаге
        t = T(0.62); return sweep_noise(0.62, 2600, 4200, np.sin(np.pi * t / 0.62) ** .8 * (.55 + .45 * np.sin(2 * np.pi * 7 * t) ** 2))
    raise SystemExit(f"нет звука {kind}")


src, events, dst = sys.argv[1], json.loads(Path(sys.argv[2]).read_text()), sys.argv[3]
voice = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", src, "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
fx = np.zeros(len(voice)); cache = {}
for e in events:
    x = cache.setdefault(e["kind"], None)
    if x is None:
        x = make(e["kind"]); x = cache[e["kind"]] = x / abs(x).max()
    i = max(0, round(e["t"] * R)); y = x[:max(0, len(fx) - i)] * (0.15 if e["kind"] == "riser" else 0.10) * e.get("gain", 1)
    fx[i:i + len(y)] += y
mix = voice + fx[:, None]
k = min(1, 0.86 / abs(mix).max()); mix *= k
db = lambda v: 20 * np.log10(v + 1e-9)
print(f"звуков {len(events)}, пик эффектов {db(abs(fx).max()):.1f} дБ, пик смеси {db(abs(mix).max()):.1f} дБ, общий множитель {k:.3f}")
with tempfile.TemporaryDirectory() as d:
    raw = Path(d) / "m.f32"; raw.write_bytes(mix.astype(np.float32).tobytes())
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", src, "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", str(raw), "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "-shortest", "-movflags", "+faststart", dst], check=True)
