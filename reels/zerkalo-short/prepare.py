"""Короткая версия «Не любят?»: фразы переставлены. Пишет IMG_3740-short.mp4, words.json, keep.json.
Куски - секунды исходника IMG_3740, берутся из готового IMG_3740-calm-ig.mp4 (1,05x, с запасом под Инстаграм)."""
import json, subprocess, tempfile
from math import floor
import numpy as np
SRC, OUT, D = "incoming/src/IMG_3740-calm-ig.mp4", "incoming/src/IMG_3740-short.mp4", "reels/zerkalo-short/"
V, R = 1.05, 48000   # автор: 1,2 в короткой версии слишком быстро
# паузы после фраз оставлены: короткий вдох между мыслями
SEG = [(.87, 2.62), (37.8, 39.265), (40.29, 41.1), (41.36, 43.5), (43.72, 45.95), (46.32, 47.5), (18.42, 19.92), (32.22, 35.05)]
W = '''Если .9 1.15|вам 1.15 1.22|кажется, 1.23 1.54|что 1.56 1.74|вас 1.74 1.88|не 1.88 2.04|любят. 2.04 2.44|пенять 37.84 38.08|на 38.08 38.2|окружающий 38.2 38.65|мир, 38.65 38.82|на 38.86 38.98|людей, 38.98 39.25|это 40.33 40.41|бесполезно. 40.42 41.03|Потому 41.39 41.6|что 41.6 41.8|мир 42.15 42.32|это 42.33 42.41|просто 42.41 42.56|проекция 42.56 43.45|ваших 43.77 44.2|бессознательных 44.5 45.8|конструкций 46.39 46.79|в 46.79 46.85|голове. 46.85 47.22|Пока 18.43 18.5|вы 18.5 18.66|сами 18.66 18.88|себя 18.88 19.13|не 19.13 19.31|полюбите, 19.31 19.86|мир 32.34 32.6|будет 32.6 32.75|вам 32.75 33.06|зеркалить 33.06 33.6|ровно 33.6 33.97|такое 33.97 34.16|же 34.16 34.37|отношение. 34.37 34.9'''
ACC = {"бесполезно.", "полюбите,", "зеркалить"}
fr = [(floor(a / V * 30 + 1e-6), round(b / V * 30)) for a, b in SEG]
start = np.cumsum([0] + [b - a for a, b in fr])
au = np.frombuffer(subprocess.run(["ffmpeg", "-v", "error", "-i", SRC, "-ac", "1", "-ar", str(R), "-f", "f32le", "-"], capture_output=True).stdout, np.float32)
parts = []
for a, b in fr:
    x = au[a * R // 30:b * R // 30].copy(); f = int(.006 * R); x[:f] *= np.linspace(0, 1, f); x[-f:] *= np.linspace(1, 0, f); parts.append(x)
with tempfile.NamedTemporaryFile(suffix=".f32") as t:
    np.concatenate(parts).tofile(t.name)
    sel = ";".join(f"[s{i}]trim=start_frame={a}:end_frame={b},setpts=PTS-STARTPTS[v{i}]" for i, (a, b) in enumerate(fr)); n = len(fr)
    subprocess.run(["ffmpeg", "-v", "error", "-y", "-i", SRC, "-f", "f32le", "-ar", str(R), "-ac", "1", "-i", t.name, "-filter_complex",
                    f"[0:v]split={n}" + "".join(f"[s{i}]" for i in range(n)) + ";" + sel + ";" + "".join(f"[v{i}]" for i in range(n)) + f"concat=n={n}:v=1[v]",
                    "-map", "[v]", "-map", "1:a", "-r", "30", "-c:v", "libx264", "-crf", "9", "-preset", "fast", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "256k", OUT], check=True)
total = int(start[-1]) / 30; words = []
for w in W.split("|"):
    t, s, e = w.rsplit(" ", 2); s, e = float(s), float(e)
    i = next(i for i, (a, b) in enumerate(SEG) if a <= s and e <= b)
    m = lambda x: round((start[i] + x / V * 30 - fr[i][0]) / 30, 3)
    words.append(dict(word=t, start=max(0, m(s)), end=m(e), **({"accent": True} if t in ACC else {})))
json.dump(words, open(D + "words.json", "w"), ensure_ascii=False, indent=0); json.dump([[0, round(total - .01, 3)]], open(D + "keep.json", "w"))
# мемы, камера, буквы и звуки считаются от склеек
c = [round(float(x) / 30, 3) for x in start]
at = lambda w: next(x["start"] for x in words if x["word"] == w)
M = "../../incoming/memes/"
json.dump([dict(start=c[1], end=c[3], file=M + "obvinit.jpg", name="Кого бы обвинить", cut=True), dict(start=c[7], end=c[8], file=M + "sam-uchish.jpg", name="Ты сам учишь людей", cut=True)], open(D + "memes.json", "w"), ensure_ascii=False)
json.dump([[0, 1, 0], [c[1], 1.08, 0], [c[3], 1, 0], [c[6], 1.13, 0], [c[7], 1, 0]], open(D + "camera.json", "w"))
L = json.load(open(D + "letters.json")); L["titles"][0]["to"] = c[1]; L["behind"] = [[0, int(start[1])]]; json.dump(L, open(D + "letters.json", "w"))
json.dump([dict(t=0, kind="riser", gain=.9), dict(t=c[1], kind="pop", gain=.8), dict(t=at("бесполезно."), kind="thud", gain=.6), dict(t=c[6], kind="whoosh", gain=.45), dict(t=c[7], kind="pop", gain=.8), dict(t=at("зеркалить"), kind="chime", gain=.45)], open(D + "sfx.json", "w"))
print("кадров", int(start[-1]), "длина", round(total, 2), "склейки", [round(x / 30, 2) for x in start]); print(" ".join(f"{w['word']}[{w['start']}]" for w in words))
