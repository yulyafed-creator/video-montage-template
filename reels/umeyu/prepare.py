"""«Теперь я умею»: собирает основу ролика (автор + символы) без текста.
Сетка склеек - как в образце, чтобы тот же звук из Инстаграма попадал в кадры.
Символы - Mixkit (бесплатная лицензия), приводятся к одному тёплому бежевому тону."""
import subprocess, sys, json
from pathlib import Path
import cv2, numpy as np
FPS = 30; W, H = 1080, 1920
ME = "incoming/ref/reels-2705.mov"; ST = Path("incoming/stock/umeyu")
P = json.load(open("reels/umeyu/plan.json"))
# тон: тени кофейные, середина песочная, света кремовые
X = [0, 70, 140, 200, 255]; LUT = np.stack([np.interp(np.arange(256), X, c) for c in ([12, 52, 116, 176, 226], [15, 66, 141, 201, 240], [22, 86, 168, 221, 250])], 1)  # BGR

def read(src, t, dur, n, w, h, vf=""):
    r = subprocess.run(["ffmpeg", "-v", "error", "-ss", str(t), "-t", str(dur + .2), "-i", str(src), "-an", "-vf", f"{vf}setpts=(PTS-STARTPTS)*{n / FPS / dur},fps={FPS},scale={w}:{h}:flags=lanczos", "-frames:v", str(n), "-pix_fmt", "bgr24", "-f", "rawvideo", "-"], capture_output=True, check=True).stdout
    f = np.frombuffer(r, np.uint8).reshape(-1, h, w, 3); assert len(f) >= n - 1, (src, len(f), n)
    return [f[min(i, len(f) - 1)] for i in range(n)]

# мягкое затемнение под надписью: белый текст терялся на светлой одежде и плитке
SHADE = 1 - .52 * np.clip((np.arange(H) - 1080) / 380, 0, 1)[:, None, None] ** 1.5

def stock(s, n):
    """кадр: вертикальная полоса в родном размере, медленный наезд, единый тон"""
    f = ST / f"{s['id']}.mp4"
    sw, sh = map(int, subprocess.run(["ffprobe", "-v", "error", "-select_streams", "v", "-show_entries", "stream=width,height", "-of", "csv=p=0", str(f)], capture_output=True, text=True).stdout.strip().split(","))
    h = int(sh / s.get("zoom", 1)) // 2 * 2; w = int(h * 9 / 16) // 2 * 2
    # автор 24.12: растянутый кадр с огнём - «очень плохое качество». Растягивать нельзя.
    assert w >= 1080 * 1.05, f"{s['id']}: полоса {w} px, нужно от 1134 - взять исходник 4K"
    x = int(np.clip(s["cx"] * sw - w / 2, 0, sw - w)); y = int(np.clip(s.get("cy", .5) * sh - h / 2, 0, sh - h))
    src = read(f, s["t"], n / FPS * s.get("speed", 1.25), n, w, h, f"crop={w}:{h}:{x}:{y},"); out = []
    lo, hi = np.percentile(cv2.cvtColor(src[len(src) // 2], cv2.COLOR_BGR2GRAY), (.5, 99.7))
    for i, g in enumerate(src):
        z = 1 + .05 * i / n; cw, ch = w / z, h / z
        M = np.float32([[W / cw, 0, -(w - cw) / 2 * W / cw], [0, H / ch, -(h - ch) / 2 * H / ch]])
        g = cv2.warpAffine(g, M, (W, H), flags=cv2.INTER_AREA if cw > W * 1.3 else cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        l = np.clip((g @ [.114, .587, .299] - lo) / (hi - lo), 0, 1) ** s.get("gamma", 1) * 255
        i0 = l.astype(np.uint8); k = (l - i0)[..., None]; c = LUT[i0] * (1 - k) + LUT[np.minimum(i0 + 1, 255)] * k   # без ступенек на небе
        out.append(np.clip((c * .88 + g * .12) * SHADE + .5, 0, 255).astype(np.uint8))
    return out

def clip(s, n):
    return read(ME, s["t"], s["dur"], n, W, H) if s["id"] == "me" else stock(s, n)

if __name__ == "__main__":
    cuts = [s["at"] for s in P["scenes"]] + [P["end"]]; jobs = [(s, b - a) for s, a, b in zip(P["scenes"], cuts, cuts[1:])]
    if "--test" in sys.argv:
        from concurrent.futures import ThreadPoolExecutor
        def three(j): c = clip(*j); return cv2.resize(np.vstack([c[0], c[len(c) // 2], c[-1]]), (270, 1440), interpolation=cv2.INTER_AREA)
        with ThreadPoolExecutor(3) as ex: cv2.imwrite(sys.argv[-1], np.hstack(list(ex.map(three, [j for j in jobs if j[0]["id"] != "me"]))))
        sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709", "-c:v", "libx264", "-crf", "9", "-preset", "fast", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", sys.argv[1]], stdin=subprocess.PIPE)
    for j in jobs:
        for f in clip(*j): p.stdin.write(f.tobytes())
    p.stdin.close(); sys.exit(p.wait())
