"""«Хорошая девочка устала»: 18 кусков IMG_3931-3948 -> одна дорожка incoming/src/hvalili-cut.mp4 + планы.
Кадр: лицо как в съёмке, без резких приближений - один медленный наезд до 3,5% и обратно на весь ролик.
Вокруг тёмные поля (Инстаграм срезает по 51 px с боков), дубли выровнены по глазам, стыки сглажены движением.
Скорость V: кадр между двумя исходными строится сдвигом по движению, без смешивания - рывков нет."""
import json, os, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
S, D, R = Path("incoming/src/hvalili"), Path("reels/hvalili"), 48000
V = 1.15   # скорость
CW, CH, W0, H0, L0, T0 = 1038, 1776, 978, 1673, 51, 78   # вырез из съёмки -> место в кадре: 978 px шириной видны на телефоне целиком
BREATH, PERIOD, FIELD = .035, 9.0, (11, 9, 8)            # наезд, секунд на круг, цвет полей BGR (тёплый почти чёрный)
# кусок, начало, конец, слова через | (исправленные), пауза после фразы оставлена внутри интервала
SEG = [tuple(x) for x in json.load(open(D / "cut.json"))]
fr = [round((b - a) * 30 / V) for _, a, b, _ in SEG]; start = np.cumsum([0] + fr)
load = lambda n: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S / f"IMG_{n}.mov", "-vn", "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
parts, words = [], []
for i, ((n, a, b, text), m) in enumerate(zip(SEG, fr)):
    i0 = round(a * R); x = load(n)[i0:i0 + round(m * V * R / 30)].copy(); f = int(.008 * R); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); parts.append(x)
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
json.dump([[0, 1, 0]], open(D / "camera.json", "w"))   # приближений поверх нет: наезд уже в дорожке
# заголовок и типажи: каллиграфия + антиква (ScriptTitle.tsx, выбор автора 24.12), буквы над лицом
hook = at("И первое"); T = []
for i, (t, name, size) in enumerate((("И первое", "Удобная", 134), ("Второе", "Отличница", 134), ("Третье", "Самостоятельная", 108), ("А вот", "Незаметная", 125)), 1):
    f = at(t); T.append({"n": i, "text": name, "size": size, "from": f, "to": min([f + 105] + [m[0] for m in M if m[0] > f])})
json.dump(dict(hook=dict(caps="ХОРОШАЯ ДЕВОЧКА", script="Устала", to=hook), labels=T), open(D / "titles.json", "w"), ensure_ascii=False)
S_ = [(0, "shutter", 1.1)] + [(f, "pop", .8) for f, *_ in M] + [(at(t), "whoosh", .45) for t in ("И первое", "Второе", "Третье", "А вот")] + [(at("Причём"), "thud", .6), (at("Ну, хоть"), "thud", .5), (at("Так вот"), "chime", .45)]
json.dump([dict(t=sec(f), kind=k, gain=g) for f, k, g in sorted(S_)], open(D / "sfx.json", "w"))
print("мемы", open(D / "memes.json").read())
np.concatenate(parts).tofile("/tmp/hv0.f32")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "/tmp/hv0.f32", "-af", f"rubberband=tempo={V}:pitchq=quality,apad,atrim=end={total / 30}", "-f", "f32le", "/tmp/hv.f32"], check=True)
if "--words" in sys.argv: sys.exit()


TAKES = json.load(open(D / "takes.json"))   # дубль -> центр лица и линия глаз в точках съёмки
yy, xx = np.mgrid[0:H0, 0:W0].astype(np.float32); RAD = 20   # чёткий край со скруглением, как у фотографии
qx, qy = np.maximum(np.abs(xx - (W0 - 1) / 2) - W0 / 2 + RAD, 0), np.maximum(np.abs(yy - (H0 - 1) / 2) - H0 / 2 + RAD, 0)
MASK = np.clip(RAD + .5 - np.hypot(qx, qy), 0, 1)[..., None]


def seg(i):
    out = f"/tmp/hvseg/{i:02d}.mp4"
    if os.environ.get("ONLY") and str(i) not in os.environ["ONLY"].split(","): return out
    cv2.setNumThreads(1); n, a, _, _ = SEG[i]; W, H = 1080, 1920; f0 = int(a * 30); need = int(fr[i] * V + a * 30 - f0) + 3
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", S / f"IMG_{n}.mov", "-an", "-vf", f"fps=30,trim=start_frame={f0}:end_frame={f0 + need}", "-fps_mode", "passthrough", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); field = np.full((H, W, 3), FIELD, np.uint8)
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-threads", "1", "-preset", "veryfast", "-crf", "9", out], stdin=subprocess.PIPE)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); g = lambda k: cv2.cvtColor(cv2.resize(F[k], (W // 2, H // 2), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    cx, ey = TAKES[str(n)]; x0, y0 = float(np.clip(cx - 540, 0, W - CW)), float(np.clip(ey - 705, 0, H - CH))   # глаза во всех дублях на одной линии
    for m in range(fr[i]):
        z = float(1 + BREATH * .5 * (1 - np.cos(2 * np.pi * (int(start[i]) + m) / 30 / PERIOD)))   # одна непрерывная волна через все склейки
        px, py = CW / 2, 640.; bx = x0 + px + ((xx + .5) * CW / W0 - px) / z - .5; by = y0 + py + ((yy + .5) * CH / H0 - py) / z - .5; bx, by = bx.astype(np.float32), by.astype(np.float32)
        p = a * 30 - f0 + m * V; c = min(int(p + .5), len(F) - 1); d = p - c; o = c + (1 if d > 0 else -1); x, y = bx, by
        if abs(d) > .04 and 0 <= o < len(F):   # до середины между кадрами: сдвиг ближайшего по движению
            fl = cv2.resize(dis.calc(g(c), g(o), None), (W, H)) * 2 * abs(d)
            fl = cv2.remap(fl, bx, by, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); x, y = bx - fl[..., 0], by - fl[..., 1]
        q = cv2.remap(F[c], x, y, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE).astype(np.float32)
        f = field.copy(); f[T0:T0 + H0, L0:L0 + W0] = np.clip(q * MASK + np.float32(FIELD) * (1 - MASK) + .5, 0, 255); wr.stdin.write(f.tobytes())
    wr.stdin.close(); assert wr.wait() == 0; return out


def soften(src, dst, half=3):
    """Стык без рывка: по half кадров с каждой стороны склейки заменяются перетеканием одного положения в другое."""
    W, H = 1080, 1920; dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_MEDIUM); gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    spans = [(round(m["start"] * 30), round(m["end"] * 30)) for m in json.load(open(D / "memes.json"))]; cuts = {int(c) for c in start[1:-1] if not any(a <= c <= b for a, b in spans)}
    rd = subprocess.Popen(["ffmpeg", "-v", "error", "-i", src, "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-preset", "veryfast", "-crf", "9", dst], stdin=subprocess.PIPE)
    buf, n, S3 = {}, 0, W * H * 3
    def morph(A, B, t):
        sm = lambda f: cv2.GaussianBlur(cv2.cvtColor(cv2.resize(f, (W // 4, H // 4), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY), (0, 0), 1.2)
        up = lambda f: cv2.GaussianBlur(cv2.resize(f, (W, H)) * 4, (0, 0), 6)
        ab, ba = up(dis.calc(sm(A), sm(B), None)), up(dis.calc(sm(B), sm(A), None))
        a = cv2.remap(A, gx - t * ab[..., 0], gy - t * ab[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE); b = cv2.remap(B, gx - (1 - t) * ba[..., 0], gy - (1 - t) * ba[..., 1], cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        k = np.clip((t - .25) / .5, 0, 1); return cv2.addWeighted(a, 1 - k, b, k, 0)
    def flush(upto):
        for k in sorted(q for q in buf if q < upto): wr.stdin.write(buf.pop(k).tobytes())
    while len(r := rd.stdout.read(S3)) == S3:
        buf[n] = np.frombuffer(r, np.uint8).reshape(H, W, 3); n += 1; c = n - 1 - half
        if c in cuts and c - half - 1 in buf:
            A, B = buf[c - half - 1], buf[c + half]
            for k in range(-half, half): t = (k + half + 1) / (2 * half + 1); buf[c + k] = morph(A, B, float(t * t * (3 - 2 * t)))
        flush(n - 2 * half - 3)
    flush(n); wr.stdin.close(); assert wr.wait() == 0; print("сглажено стыков", len(cuts), "кадров", n)


if __name__ == "__main__":
    Path("/tmp/hvseg").mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as ex: files = list(ex.map(seg, range(len(SEG))))   # ONLY=0,1 - пересчитать только эти куски
    Path("/tmp/hvseg/l.txt").write_text("".join(f"file '{f}'\n" for f in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "/tmp/hvseg/l.txt", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "/tmp/hv.f32", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "pcm_s16le", "/tmp/hvseg/all.mov"], check=True)
    soften("/tmp/hvseg/all.mov", "/tmp/hvseg/soft.mp4")
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", "/tmp/hvseg/soft.mp4", "-i", "/tmp/hvseg/all.mov", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "incoming/src/hvalili-cut.mp4"], check=True)
