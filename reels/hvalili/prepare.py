"""«За что вас хвалили»: 18 кусков IMG_3931-3948 -> одна дорожка. Пишет incoming/src/hvalili-cut.mp4, words.json, keep.json,
memes.json, camera.json, letters.json, sfx.json. Скорость родная (1,0): кадры не пересчитываются."""
import json, re, subprocess, sys
from pathlib import Path
import numpy as np
S, D, R = Path("incoming/src/hvalili"), Path("reels/hvalili"), 48000
# кусок, начало, конец, слова через | (исправленные), пауза после фразы оставлена внутри интервала
SEG = [tuple(x) for x in json.load(open(D / "cut.json"))]
fr = [(round(a * 30), round(b * 30)) for _, a, b, _ in SEG]; start = np.cumsum([0] + [b - a for a, b in fr])
load = lambda n: np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", S / f"IMG_{n}.mov", "-vn", "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True, check=True).stdout, np.float32)
parts, words = [], []
for i, ((n, a, b, text), (fa, fb)) in enumerate(zip(SEG, fr)):
    x = load(n)[fa * R // 30:fb * R // 30].copy(); f = int(.008 * R); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); parts.append(x)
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
T = [title(n, 540, y, .43, 0, hook) for n, y in (("l1", 308), ("l2", 405), ("l3", 502))]
for i, t in enumerate(("И первое", "Второе", "Третье", "А вот"), 1):   # цифра крупно слева, название справа
    f = at(t); d = wide(sz(f"n{i}")) * .95; w = wide(sz(f"t{i}")); k = min(.47, (880 - d - 38) / w); x0 = 540 - (d + 38 + w * k) / 2
    T += [title(f"n{i}", x0 + d / 2, 402, .95, f, f + 105), title(f"t{i}", x0 + d + 38 + w * k / 2, 408, k, f, f + 105)]
json.dump(dict(behind=[[0, hook]], titles=T), open(D / "letters.json", "w"))
S_ = [(0, "riser", .9)] + [(f, "pop", .8) for f, *_ in M] + [(at(t), "whoosh", .45) for t in ("И первое", "Второе", "Третье", "А вот")] + [(at("Причём"), "thud", .6), (at("Ну, хоть"), "thud", .5), (at("Так вот"), "chime", .45)]
json.dump([dict(t=sec(f), kind=k, gain=g) for f, k, g in sorted(S_)], open(D / "sfx.json", "w"))
print("мемы", open(D / "memes.json").read())
np.concatenate(parts).tofile("/tmp/hv.f32")
if "--words" in sys.argv: sys.exit()
names = sorted({s[0] for s in SEG}); cmd = ["ffmpeg", "-v", "error", "-y"]
for n in names: cmd += ["-i", str(S / f"IMG_{n}.mov")]
k = {n: [i for i, s in enumerate(SEG) if s[0] == n] for n in names}; fc = ""
for j, n in enumerate(names):
    fc += f"[{j}:v]fps=30,split={len(k[n])}" + "".join(f"[s{i}]" for i in k[n]) + ";" + "".join(f"[s{i}]trim=start_frame={fr[i][0]}:end_frame={fr[i][1]},setpts=PTS-STARTPTS[v{i}];" for i in k[n])
fc += "".join(f"[v{i}]" for i in range(len(SEG))) + f"concat=n={len(SEG)}:v=1[v]"
subprocess.run(cmd + ["-f", "f32le", "-ar", str(R), "-ac", "1", "-i", "/tmp/hv.f32", "-filter_complex", fc, "-map", "[v]", "-map", f"{len(names)}:a", "-c:v", "libx264", "-crf", "9", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", "incoming/src/hvalili-cut.mp4"], check=True)
