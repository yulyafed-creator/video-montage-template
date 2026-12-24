"""«Хорошая девочка устала»: 18 кусков IMG_3931-3948 -> одна дорожка incoming/src/hvalili-cut.mp4 + планы.
Кадр не сдвигается и не зеркалится (запрет автора): только подрезка 8% от верха, чтобы внизу не было брюк.
Скорость V: кадр между двумя исходными строится сдвигом по движению, без смешивания - рывков нет."""
import json, re, subprocess, sys
from concurrent.futures import ProcessPoolExecutor
from pathlib import Path
import cv2, numpy as np
S, D, R = Path("incoming/src/hvalili"), Path("reels/hvalili"), 48000
V, ZOOM, X0 = 1.15, 1.08, 15   # скорость, подрезка, отступ слева в точках исходника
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
Z = [("за что", 1), ("не дитё", 1.08), ("Говорите", 1), ("Причём", 1.12), ("Попробуйте на", 1), ("И ничего", 1.08), ("Второе", 1), ("Скорее всего, вы устаёте даже", 1.08), ("Попробуйте дать", 1), ("которым", 1.13), ("Третье", 1),
     ("не спрашивает", 1.06), ("устала", 1.12), ("Никому", 1.04), ("А вот", 1), ("Потому", 1.1), ("Ну, хоть", 1.15), ("Так вот", 1), ("даже когда", 1.1), ("вы всё равно", 1.04), ("Напишите", 1)]
json.dump([[sec(at(t)), z, 0] for t, z in Z], open(D / "camera.json", "w"))
# заголовок выбран автором 24.12: «хорошая девочка устала»; дальше цифра и название типажа, когда он назван
hook = at("И первое"); sz = lambda n: json.load(open(f"public/projects/Hvalili/abc/{n}/sizes.json")); wide = lambda z: sum(w - 69 for w, _ in z) + 15 * (len(z) - 1)
def title(n, x, y, k, f, e): return dict(sub=n, sizes=sz(n), size=172, cx=round(x), cy=y, k=round(k, 3), step=.03, early=.55 if not f else .1, **{"from": sec(f), "to": sec(e)})
fit = lambda n, k, w=840: min(k, w / wide(sz(n)))
# кадр не сдвинут, поэтому буквы мельче; «устала» низом заходит за голову. y 290 - граница шапки Инстаграма
T = [dict(title("l1", 540, 334, fit("l1", .36, 790), 0, hook), gapAfter=[6]), title("l3", 540, 426, .5, 0, hook)]
for i, t in enumerate(("И первое", "Второе", "Третье", "А вот"), 1):   # цифра крупно слева, название справа
    f = at(t); e = min([f + 105] + [m[0] for m in M if m[0] > f]); d = wide(sz(f"n{i}")) * .78; k = fit(f"t{i}", .4, 830 - d - 34); w = wide(sz(f"t{i}")) * k; x0 = 540 - (d + 34 + w) / 2
    T += [title(f"n{i}", x0 + d / 2, 376, .78, f, e), title(f"t{i}", x0 + d + 34 + w / 2, 342, k, f, e)]
json.dump(dict(ig=False, behind=[[0, hook]], titles=T), open(D / "letters.json", "w"))
S_ = [(0, "riser", .9)] + [(f, "pop", .8) for f, *_ in M] + [(at(t), "whoosh", .45) for t in ("И первое", "Второе", "Третье", "А вот")] + [(at("Причём"), "thud", .6), (at("Ну, хоть"), "thud", .5), (at("Так вот"), "chime", .45)]
json.dump([dict(t=sec(f), kind=k, gain=g) for f, k, g in sorted(S_)], open(D / "sfx.json", "w"))
print("мемы", open(D / "memes.json").read())
np.concatenate(parts).tofile("/tmp/hv0.f32")
subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "/tmp/hv0.f32", "-af", f"rubberband=tempo={V}:pitchq=quality,apad,atrim=end={total / 30}", "-f", "f32le", "/tmp/hv.f32"], check=True)
if "--words" in sys.argv: sys.exit()


def seg(i):
    cv2.setNumThreads(1); n, a, _, _ = SEG[i]; W, H = 1080, 1920; f0 = int(a * 30); need = int(fr[i] * V + a * 30 - f0) + 3
    raw = subprocess.run(["ffmpeg", "-v", "error", "-threads", "1", "-i", S / f"IMG_{n}.mov", "-an", "-vf", f"fps=30,trim=start_frame={f0}:end_frame={f0 + need}", "-fps_mode", "passthrough", "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    F = np.frombuffer(raw, np.uint8).reshape(-1, H, W, 3); out = f"/tmp/hvseg/{i:02d}.mp4"
    wr = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", "30", "-i", "-", "-vf", "scale=out_color_matrix=bt709:out_range=tv,format=yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:v", "libx264", "-threads", "1", "-preset", "veryfast", "-crf", "9", out], stdin=subprocess.PIPE)
    dis = cv2.DISOpticalFlow_create(cv2.DISOPTICAL_FLOW_PRESET_FAST); gx, gy = np.meshgrid(np.arange(W, dtype=np.float32), np.arange(H, dtype=np.float32))
    bx, by = X0 + (gx + .5) / ZOOM - .5, (gy + .5) / ZOOM - .5; g = lambda k: cv2.cvtColor(cv2.resize(F[k], (W // 2, H // 2), interpolation=cv2.INTER_AREA), cv2.COLOR_BGR2GRAY)
    for m in range(fr[i]):
        p = a * 30 - f0 + m * V; c = int(p + .5); d = p - c; o = c + (1 if d > 0 else -1); x, y = bx, by
        c = min(c, len(F) - 1)
        if abs(d) > .04 and 0 <= o < len(F):   # до середины между кадрами: сдвиг ближайшего по движению
            fl = cv2.resize(dis.calc(g(c), g(o), None), (W, H)) * 2 * abs(d)
            fl = cv2.remap(fl, bx, by, cv2.INTER_LINEAR, borderMode=cv2.BORDER_REPLICATE); x, y = bx - fl[..., 0], by - fl[..., 1]
        z = cv2.remap(F[c], x, y, cv2.INTER_LANCZOS4, borderMode=cv2.BORDER_REPLICATE)
        z = cv2.addWeighted(z, 1.18, cv2.GaussianBlur(z, (0, 0), 1.4), -.18, 0)   # возврат чёткости после подрезки
        wr.stdin.write(z.tobytes())
    wr.stdin.close(); assert wr.wait() == 0; return out


if __name__ == "__main__":
    Path("/tmp/hvseg").mkdir(exist_ok=True)
    with ProcessPoolExecutor(4) as ex: files = list(ex.map(seg, range(len(SEG))))
    Path("/tmp/hvseg/l.txt").write_text("".join(f"file '{f}'\n" for f in files))
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-f", "concat", "-safe", "0", "-i", "/tmp/hvseg/l.txt", "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "/tmp/hv.f32", "-map", "0:v", "-map", "1:a", "-c:v", "copy", "-c:a", "aac", "-b:a", "256k", "incoming/src/hvalili-cut.mp4"], check=True)
