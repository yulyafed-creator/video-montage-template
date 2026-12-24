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

def stock(s, n):
    """символ: вертикальная полоса кадра, медленный наезд, единый тон, лёгкое зерно"""
    src = read(ST / f"{s['id']}.mp4", s["t"], s["dur"], n, 1280 * 2, 720 * 2, "hflip," if s.get("flip") else ""); out = []
    rng = np.random.default_rng(1); lo, hi = np.percentile(cv2.cvtColor(src[0], cv2.COLOR_BGR2GRAY), (.5, 99.7))
    for i, f in enumerate(src):
        z = s.get("zoom", 1) * (1 + .05 * i / n); h = 1440 / z; w = h * 9 / 16
        x = np.clip(s["cx"] * 2560 - w / 2, 0, 2560 - w); y = np.clip(s.get("cy", .5) * 1440 - h / 2, 0, 1440 - h)
        M = np.float32([[W / w, 0, -x * W / w], [0, H / h, -y * H / h]])
        g = cv2.warpAffine(f, M, (W, H), flags=cv2.INTER_CUBIC, borderMode=cv2.BORDER_REPLICATE)
        g = np.clip(g + .5 * (g.astype(np.float32) - cv2.GaussianBlur(g, (0, 0), 2)), 0, 255)
        l = np.clip((g @ [.114, .587, .299] - lo) / (hi - lo), 0, 1) ** s.get("gamma", 1) * 255
        l += cv2.resize(rng.normal(0, 5, (H // 2, W // 2)), (W, H))
        c = LUT[np.clip(l, 0, 255).astype(np.uint8)]
        out.append(np.clip(c * .88 + g * .12, 0, 255).astype(np.uint8))
    return out

if __name__ == "__main__":
    test = "--test" in sys.argv; cuts = [s["at"] for s in P["scenes"]] + [P["end"]]; clips = []
    for s, a, b in zip(P["scenes"], cuts, cuts[1:]):
        n = b - a
        clips.append(read(ME, s["t"], s["dur"], n, W, H) if s["id"] == "me" else stock(s, n))
    if test:
        cv2.imwrite(sys.argv[-1], np.hstack([cv2.resize(np.vstack([c[0], c[-1]]), (270, 960), interpolation=cv2.INTER_AREA) for c in clips])); sys.exit()
    p = subprocess.Popen(["ffmpeg", "-v", "error", "-y", "-f", "rawvideo", "-pix_fmt", "bgr24", "-s", f"{W}x{H}", "-r", str(FPS), "-i", "-", "-vf", "scale=out_color_matrix=bt709", "-c:v", "libx264", "-crf", "9", "-preset", "fast", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", sys.argv[1]], stdin=subprocess.PIPE)
    for k, c in enumerate(clips):
        for i, f in enumerate(c):
            p.stdin.write(f.tobytes())
    p.stdin.close(); sys.exit(p.wait())
