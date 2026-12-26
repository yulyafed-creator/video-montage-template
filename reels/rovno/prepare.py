"""«Да, ровно. Спасибо, пап» (сценарий 10): один дубль IMG_4068 -> incoming/src/rovno-cut.mp4 + звук rovno-voice.wav.
Как в reels/hvalili: прямые склейки, кадры съёмки как есть, мягкий зум на ключевых фразах, поля по бокам.
Звук - оригинал: atempo 1,1 и ровная прибавка громкости (съёмка тихая, -34 LUFS), без обработки.
cut.json: начало, конец, конец речи внутри куска (дальше пауза), слова: * - акцент, _ - не разрывать строку."""
import json, os, re, subprocess
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
SRC, D, R, V, GAIN = "incoming/src/scen/IMG_4068.mp4", Path("reels/rovno"), 48000, float(os.environ.get("SPEED", 1.1)), 8
W0, H0, L0, FIELD = 978, 1920, 51, (11, 9, 8)
SEG = json.load(open(D / "cut.json")); X = json.load(open(D / "shift.json")) if (D / "shift.json").exists() else [51] * len(SEG)   # левый край выреза, 0-102
fr = [round((b - a) * 30 / V) for a, b, _, _ in SEG]; start = [int(x) for x in np.cumsum([0] + fr)]; total = start[-1]
plain = lambda t: t.replace("*", "").replace("_", " ")
at = lambda t: next(start[i] for i, x in enumerate(SEG) if t in plain(x[3])); sec = lambda f: round(f / 30, 3)
KEY = [("обнять", 1.025), ("а где ты был", 1.025), ("Так ровно.", 1.025), ("простила", 1.02), ("Я люблю", 1.025)]
ZIN, ZOUT = 27, 33
WARM = "format=gbrp,curves=r='0/0 0.25/0.305 0.5/0.60 0.75/0.845 1/1':g='0/0 0.25/0.26 0.5/0.52 0.75/0.77 1/0.98':b='0/0 0.25/0.235 0.5/0.475 0.75/0.70 1/0.9'"   # съёмка холодная и темнее «Хорошей девочки»: тот же тёплый тон
soft = lambda t: (lambda c: c * c * c * (c * (6 * c - 15) + 10))(np.clip(t, 0, 1))
def zoom(n):
    z = 1.
    for t, k in KEY:
        a = at(t); e = max(next(x for x in start if x > a), a + ZIN + 6); z = max(z, 1 + (k - 1) * float(soft((n - a) / ZIN) * (1 - soft((n - e) / ZOUT))))
    return z
def seg(i):
    cv2.setNumThreads(1); a = SEG[i][0]; W, H = 720, 1280; f0 = int(a * 30); need = int(fr[i] * V + a * 30 - f0) + 2; out = f"/tmp/rvseg/{i:02d}.mp4"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-ss", str(max(0, f0 / 30 - .001)), "-i", SRC, "-an", "-vf", "fps=30", "-frames:v", str(need), "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3)
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", "1080x1920", "-r", "30", "-i", "-", "-vf", WARM + ",scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-threads", "1", "-preset", "veryfast", "-crf", "9", out], stdin=subprocess.PIPE)
    for m in range(fr[i]):
        z = zoom(start[i] + m); s = 1.5 * z; px, py = (X[i] + .54 * W0) / 1.5, 730 / 1.5   # к лицу
        M = np.float32([[s, 0, .54 * W0 - px * s + .5 * (s - 1)], [0, s, 730 - py * s + .5 * (s - 1)]]); c = min(int(a * 30 - f0 + m * V + .5), len(F) - 1)
        f = np.full((H0, 1080, 3), FIELD, np.uint8); f[:, L0:L0 + W0] = cv2.warpAffine(F[c], M, (W0, H0), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE); wr.stdin.write(f.tobytes())
    wr.stdin.close(); assert wr.wait() == 0; return out
if __name__ == "__main__":
    y = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-vn", "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
    parts, words = [], []
    for i, ((a, b, e, text), m) in enumerate(zip(SEG, fr)):
        x = y[round(a * R):][:round(m * V * R / 30)].copy(); f = int(.008 * R); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; parts.append(x)
        T = text.split(); w = [len(re.findall("[аеёиоуыэюя]", t.lower())) + .5 for t in T]; g = np.cumsum([0] + w) / sum(w); s0, s1 = start[i] / 30, start[i] / 30 + (e - a) / V
        for t, u, v in zip(T, g, g[1:]): words.append(dict(word=plain(t), start=round(s0 + (s1 - s0) * u, 3), end=round(s0 + (s1 - s0) * v, 3), **({"accent": True} if "*" in t else {})))
        words[-1]["end"] = round(start[i + 1] / 30 - .03, 3)   # последнее слово держим и на паузе: иначе «десять» мелькает
    dump = lambda n, o: json.dump(o, open(D / n, "w"), ensure_ascii=False)
    dump("words.json", words); dump("keep.json", [[0, round(total / 30 - .01, 3)]]); dump("cuts.json", [sec(c) for c in start[1:-1]])
    dump("titles.json", dict(hook=dict(caps="ДА, РОВНО", script="Спасибо, пап", to=start[2]), labels=[], total=total)); dump("sfx.json", [dict(t=0, kind="shutter", gain=.33)])
    np.concatenate(parts).tofile("/tmp/rv.f32")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "/tmp/rv.f32", "-af", f"atempo={V},volume={GAIN}dB,apad,atrim=end={total / 30}", "-c:a", "pcm_s16le", "incoming/src/rovno-voice.wav"], check=True)
    Path("/tmp/rvseg").mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as ex: files = list(ex.map(seg, range(len(SEG))))
    Path("/tmp/rvseg/l.txt").write_text("".join(f"file '{f}'\n" for f in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "/tmp/rvseg/l.txt", "-i", "incoming/src/rovno-voice.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "incoming/src/rovno-cut.mp4"], check=True); print("кадров", total, round(total / 30, 1), "с")
