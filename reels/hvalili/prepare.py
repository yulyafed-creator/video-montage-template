"""«Хорошая девочка устала»: куски съёмки IMG_3931-3948 -> одна дорожка incoming/src/hvalili-cut.mp4 + звук incoming/src/hvalili-voice.wav.
По просьбе автора 25.12.2026 всё просто: прямые склейки, кадры берутся из съёмки как есть (без дорисовки промежуточных и «мягких стыков» -
они размывали волосы и лицо), мягкий зум на ключевых фразах, поля по краям. Звук - оригинал, только чуть ускорен."""
import json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
S, D, R = Path("incoming/src/hvalili"), Path("reels/hvalili"), 48000
V = 1.1   # скорость
CW, CH, W0, H0, L0, T0 = 1038, 1776, 978, 1673, 51, 78   # вырез из съёмки -> место в кадре: 978 px шириной видны на телефоне целиком
FIELD = (11, 9, 8)   # цвет полей BGR (тёплый почти чёрный)
# кусок, начало, конец, слова через | (исправленные), пауза после фразы оставлена внутри интервала
SEG = [tuple(x) for x in json.load(open(D / "cut.json"))]
fr = [round((b - a) * 30 / V) for _, a, b, _ in SEG]; start = np.cumsum([0] + fr)
load = lambda n: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S / f"IMG_{n}.mov", "-vn", "-ac", "2", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32).reshape(-1, 2)
parts, words = [], []
for i, ((n, a, b, text), m) in enumerate(zip(SEG, fr)):
    i0 = round(a * R); x = load(n)[i0:i0 + round(m * V * R / 30)].copy(); f = int(.008 * R); x[:f] *= np.linspace(0, 1, f)[:, None]; x[-f:] *= np.linspace(1, 0, f)[:, None]; parts.append(x)
    # время слов: по слогам внутри куска (куски по 1-3 с, речь ровная); распознавание на паузах врёт
    if text[0] == "~": continue   # на экране буквы с цифрой, субтитр не дублируем
    T = text.split(); W = [len(re.findall("[аеёиоуыэюя]", t.lower())) + .5 for t in T]; g = np.cumsum([0] + W) / sum(W)
    s0, s1 = start[i] / 30 + .06, start[i + 1] / 30 - .1
    for t, u, v in zip(T, g, g[1:]):
        words.append(dict(word=t.replace("*", "").replace("_", " "), start=round(s0 + (s1 - s0) * u, 3), end=round(s0 + (s1 - s0) * v, 3), **({"accent": True} if "*" in t else {})))
total = int(start[-1]); json.dump(words, open(D / "words.json", "w"), ensure_ascii=False, indent=0); json.dump([[0, round(total / 30 - .01, 3)]], open(D / "keep.json", "w"))
print("кадров", total, "секунд", round(total / 30, 1)); print(" ".join(f"{w['word']}[{w['start']}]" for w in words))
# мемы, камера, буквы и звуки считаются от склеек: at(начало фразы) = кадр
at = lambda t: next(int(start[i]) for i, x in enumerate(SEG) if x[3].strip("~").replace("*", "").replace("_", " ").startswith(t)); sec = lambda f: round(f / 30, 3); nx = lambda f: next(int(x) for x in start if x > f)
M = [(at("Скорее всего, вы устаёте"), 2, "incoming/memes/chuzhie-crop.jpg", "Чужие проблемы"), (at("Как будто"), 1, "incoming/memes/pinterest/мемы-4/12-12Juabut.jpg", "Терпение и труд"), (at("Просто позвольте"), 1, "incoming/memes/lezhu-crop.jpg", "Лежу планирую продуктивность"),
     (at("Да вы и сейчас"), 2, "incoming/memes/gruzovichok-crop.jpg", "Ты не грузовичок"), (at("попросить"), 1, "incoming/memes/pinterest/мемы-4/04-tyXTS-sQ.jpg", "Поддержка")]
def end(f, k):
    for _ in range(k): f = nx(f)
    return f
json.dump([dict(start=sec(f), end=sec(end(f, k)), file="../../" + p, name=n, cut=True) for f, k, p, n in M], open(D / "memes.json", "w"), ensure_ascii=False)
json.dump([sec(int(c)) for c in start[1:-1]], open(D / "cuts.json", "w")); json.dump([[0, 1, 0]], open(D / "camera.json", "w"))   # приближений поверх нет: наезд уже в дорожке
# заголовок и типажи: каллиграфия + антиква (ScriptTitle.tsx, выбор автора 24.12), буквы над лицом
hook = at("И первое"); T = []
for i, (t, name, size) in enumerate((("И первое", "Удобная", 134), ("Второе", "Отличница", 134), ("Третье", "Самостоятельная", 108), ("А вот", "Незаметная", 125)), 1):
    f = at(t); T.append({"n": i, "text": name, "size": size, "from": f, "to": min([f + 105] + [m[0] for m in M if m[0] > f])})
json.dump(dict(hook=dict(caps="ХОРОШАЯ ДЕВОЧКА", script="Устала", to=hook), labels=T, total=total), open(D / "titles.json", "w"), ensure_ascii=False)
S_ = [(0, "shutter", 1.1)] + [(f, "pop", .8) for f, *_ in M] + [(at(t), "whoosh", .45) for t in ("И первое", "Второе", "Третье", "А вот")] + [(at("Причём"), "thud", .6), (at("Ну, хоть"), "thud", .5), (at("Так вот"), "chime", .45)]
json.dump([dict(t=sec(f), kind=k, gain=round(g * .3, 3)) for f, k, g in sorted(S_)], open(D / "sfx.json", "w"))
print("мемы", open(D / "memes.json").read())
np.concatenate(parts).tofile("/tmp/hv0.f32")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "2", "-i", "/tmp/hv0.f32", "-af", f"atempo={V},apad,atrim=end={total / 30}", "-c:a", "pcm_s16le", "incoming/src/hvalili-voice.wav"], check=True)
if "--words" in sys.argv: sys.exit()


TAKES = json.load(open(D / "takes.json"))   # дубль -> центр лица, линия глаз, множитель; на весь кусок постоянные
# мягкий зум: плавно ближе к ключевой фразе и так же плавно назад. (фраза, приближение)
KEY = [("устаёте", 1.05), ("Причём", 1.06), ("сначала сказать", 1.06), ("которым вы", 1.06), ("никто не спрашивает", 1.05), ("Никому не", 1.06), ("А вот если", 1.05), ("Ну, хоть", 1.06), ("вас можно любить", 1.06)]
ZIN, ZOUT = 27, 33   # кадров на приближение и на отдаление
soft = lambda t: (lambda c: c * c * c * (c * (6 * c - 15) + 10))(np.clip(t, 0, 1))
def zoom(n):
    z = 1.
    for t, k in KEY:
        a = at(t); e = max(nx(a), a + ZIN + 6); z = max(z, 1 + (k - 1) * float(soft((n - a) / ZIN) * (1 - soft((n - e) / ZOUT))))
    return z
yy, xx = np.mgrid[0:H0, 0:W0].astype(np.float32); RAD = 20   # край со скруглением, как у фотографии
qx, qy = np.maximum(np.abs(xx - (W0 - 1) / 2) - W0 / 2 + RAD, 0), np.maximum(np.abs(yy - (H0 - 1) / 2) - H0 / 2 + RAD, 0)
MASK = np.clip(RAD + .5 - np.hypot(qx, qy), 0, 1)[..., None]


def seg(i):
    cv2.setNumThreads(1); n, a, _, _ = SEG[i]; W, H = 1080, 1920; f0 = int(a * 30); need = int(fr[i] * V + a * 30 - f0) + 2; out = f"/tmp/hvseg/{i:02d}.mp4"
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", S / f"IMG_{n}.mov", "-an", "-vf", f"fps=30,trim=start_frame={f0}:end_frame={f0 + need}", "-fps_mode", "passthrough", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); field = np.full((H, W, 3), FIELD, np.uint8)
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-threads", "1", "-preset", "veryfast", "-crf", "9", out], stdin=subprocess.PIPE)
    cx, ey, k = TAKES[str(n)]; cw, ch = CW / k, CH / k; x0, y0 = float(np.clip(cx - .54 * cw, 0, W - cw)), float(np.clip(ey - .40 * ch, 0, H - ch))
    for m in range(fr[i]):
        z = zoom(int(start[i]) + m); g = W0 / cw * z; px, py = x0 + .54 * cw, y0 + .40 * ch   # приближение к лицу
        M = np.float32([[g, 0, .54 * W0 - px * g], [0, g, .40 * H0 - py * g]]); c = min(int(a * 30 - f0 + m * V + .5), len(F) - 1)
        q = cv2.warpAffine(F[c], M, (W0, H0), flags=cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        f = field.copy(); f[T0:T0 + H0, L0:L0 + W0] = np.clip(q * MASK + np.float32(FIELD) * (1 - MASK) + .5, 0, 255); wr.stdin.write(f.tobytes())
    wr.stdin.close(); assert wr.wait() == 0; return out


if __name__ == "__main__":
    Path("/tmp/hvseg").mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as ex: files = list(ex.map(seg, range(len(SEG))))
    Path("/tmp/hvseg/l.txt").write_text("".join(f"file '{f}'\n" for f in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "/tmp/hvseg/l.txt", "-i", "incoming/src/hvalili-voice.wav", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "incoming/src/hvalili-cut.mp4"], check=True)
