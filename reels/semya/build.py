"""Рилс из фото с надписями: python reels/semya/build.py план.json выход.mp4 [--base] (--base - без надписей, для check-ig).
План: {"foto": папка, "sceny": [{photo, sec, light, focus, zoom | video, ot (с какой секунды), fx (центр кадра 0-1), svet, cvet (true - цветное, уже после old-money.sh), zum (приближение, 0 - выключить для клипа из нескольких фраз); hug (крупно, hs - размер), rk (рукописное, rs - размер), t (текст), y (верх текста), verh (ровная тень сверху вместо пятна)}]}. Склейки прямые, приближение до 5%, звука нет."""
import base64, json, pathlib, subprocess, sys, tempfile
import cv2, numpy as np
R = pathlib.Path(__file__).resolve().parents[2]; P = json.load(open(sys.argv[1])); base = "--base" in sys.argv
T = pathlib.Path(tempfile.mkdtemp()); W, H, F = 1080, 1920, 30; SW, SH = 1188, 2112
b = lambda f: base64.b64encode((R / "public/fonts" / f).read_bytes()).decode()
face = lambda n, f: "".join(f"@font-face{{font-family:{n};src:url(data:font/woff2;base64,{b(f.replace('*', s))});unicode-range:{r}}}" for s, r in (("cyrillic", "U+0400-04FF"), ("latin", "U+0000-00FF,U+2000-206F")))
css = face("C", "cormorant-*-500-normal.woff2") + face("G", "great-vibes-*-400-normal.woff2") + """*{margin:0}body{width:1080px;height:1920px;color:#FBF3E6;text-align:center;text-shadow:0 2px 10px rgba(12,8,5,.75),0 0 46px rgba(12,8,5,.7)}
.b{position:absolute;left:115px;width:850px}.h{font:116px/.98 C;text-transform:uppercase}.r{font:142px/1.1 G}.t{font:62px/1.2 C;text-wrap:balance}.t+.t{margin-top:34px}.b:before{content:"";position:absolute;z-index:-1;inset:-190px -260px;background:radial-gradient(closest-side,rgba(14,9,6,.66),rgba(14,9,6,.5) 45%,transparent)}""" + ("body{color:transparent;text-shadow:none}" if base else "")
VERH = ".b:before{inset:auto;left:-115px;top:-400px;position:absolute;width:1080px;height:1150px;background:linear-gradient(180deg,rgba(14,9,6,.42),rgba(14,9,6,.34) 45%,transparent)}"   # ровная тень на светлом небе
nb = lambda t: __import__("re").sub(r"(^|[\s«])([а-яё]{1,3}) (?=\S)", "\\1\\2\u00a0", t, flags=2).replace(" - ", "\u00a0- ")
for i, s in enumerate(P["sceny"]):
    h = f"<div class=b style='top:{s.get('y', 330)}px'>" + "".join(f"<div class={c} style='{'font-size:%dpx' % s[c + 's'] if s.get(c + 's') else ''}'>{nb(x)}</div>" for c, k in (("h", "hug"), ("r", "rk"), ("t", "t")) if s.get(k) for x in s[k].split("\n")) + "</div>"
    if not (s.get("hug") or s.get("rk") or s.get("t")): h = ""   # кадр без надписи
    (T / f"{i}.html").write_text(f"<meta charset=utf8><style>{css}{VERH if s.get('verh') else ''}</style><body>{h}")
    if s.get("photo"): subprocess.run([sys.executable, R / "scripts/old-money-photo.py", pathlib.Path(P["foto"]) / s["photo"], T / f"{i}.jpg", f"--size={SW}x{SH}", f"--light={s.get('light', .9)}", "--contrast=.12", f"--focus={s.get('focus', '.5,.5')}", f"--zoom={s.get('zoom', 1)}"], check=True)
(T / "s.cjs").write_text(f"const {{chromium}}=require('playwright');(async()=>{{const b=await chromium.launch(),p=await b.newPage({{viewport:{{width:1080,height:1920}}}});for(let i=0;i<{len(P['sceny'])};i++){{await p.goto('file://{T}/'+i+'.html');await p.evaluate(()=>document.fonts.ready);const r=await p.evaluate(()=>[...document.querySelectorAll('.b>*')].map(e=>{{const g=document.createRange();g.selectNodeContents(e);const q=g.getBoundingClientRect();return[Math.round(q.left),Math.round(q.right),Math.round(q.top),Math.round(q.bottom)]}}));console.log(i+1,JSON.stringify(r),r.some(q=>q[0]<105||q[1]>975||q[2]<290||q[3]>1500)?'ВНЕ ЗОНЫ':'');await p.screenshot({{path:'{T}/'+i+'.png',omitBackground:true}})}}await b.close()}})()")
subprocess.run(["node", T / "s.cjs"], check=True)
def klip(s):   # ч/б кадр из видео, обрезка под вертикаль
    return subprocess.Popen(["ffmpeg", "-v", "error", "-loglevel", "quiet", "-ss", str(s.get("ot", 0)), "-i", str(pathlib.Path(P["foto"]) / f"{s['video']}.mp4"), "-vf",
        f"fps={F},crop=ih*9/16:ih:(iw-ow)*{s.get('fx', .5)}:0,scale={SW}:{SH}:flags=lanczos,format={'bgr24' if s.get('cvet') else 'gray'}", "-f", "rawvideo", "-"], stdout=subprocess.PIPE)
def kadr(v, s, f):
    N = SW * SH * (3 if s.get("cvet") else 1); d = v.stdout.read(N)
    if len(d) < N: return s["last"]                       # клип кончился - держим последний кадр
    if s.get("cvet"): s["last"] = np.frombuffer(d, np.uint8).reshape(SH, SW, 3); return s["last"]
    g = np.frombuffer(d, np.uint8).reshape(SH, SW).astype(np.float32) / 255; g = g ** (1 / s.get("svet", .85)); g = g + .35 * (g * g * (3 - 2 * g) - g)
    g = g + RNG[f % 6]; s["last"] = (np.clip(np.dstack([g * .97, g * .985, g]), 0, 1) * 255).astype(np.uint8); return s["last"]
RNG = [np.random.default_rng(k).normal(0, .016, (SH, SW)).astype(np.float32) for k in range(6)]
ff = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(F), "-i", "-", "-c:v", "libx264", "-crf", "17", "-preset", "veryfast" if base else "medium", "-pix_fmt", "yuv420p", "-movflags", "+faststart", sys.argv[2]], stdin=subprocess.PIPE)
for i, s in enumerate(P["sceny"]):
    im = cv2.imread(str(T / f"{i}.jpg")) if s.get("photo") else None; vid = None if im is not None else klip(s); o = cv2.imread(str(T / f"{i}.png"), -1).astype(np.float32); a = o[..., 3:] / 255; n = round(s["sec"] * F)
    for f in range(n):
        if vid: im = kadr(vid, s, f)
        z = (W / SW) * (1 + s.get('zum', .05) * f / n); M = np.float32([[z, 0, W / 2 - z * SW / 2], [0, z, H / 2 - z * SH / 2]])
        v = cv2.warpAffine(im, M, (W, H), flags=cv2.INTER_LINEAR)
        k = a * (1 if i == 0 else min(1, (f + 1) / 7)); v = (v * (1 - k) + o[..., :3] * k + .5).astype(np.uint8)
        ff.stdin.write(v.tobytes())
ff.stdin.close(); sys.exit(ff.wait())
