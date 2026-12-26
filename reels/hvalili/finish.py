"""Второй проход: рендерятся только куски с буквами (titles.json), остальное берётся из готовой основы.
    python reels/hvalili/finish.py основа.mp4 выход.mp4 рабочая-папка [имя Композиция]   (имя: reels/имя и incoming/src/имя-voice.wav)"""
import json, shutil, subprocess, sys
from pathlib import Path
base, out, W = sys.argv[1], sys.argv[2], Path(sys.argv[3]).resolve(); W.mkdir(parents=True, exist_ok=True)
N, C = sys.argv[4:6] if len(sys.argv) > 5 else ("hvalili", "Hvalili")
L = json.load(open(f"reels/{N}/titles.json"))
R = []
for a, b in [(0, L["hook"]["to"])] + [(t["from"], t["to"]) for t in L["labels"]]:
    if R and a <= R[-1][1]: R[-1][1] = max(b, R[-1][1])
    else: R.append([a, b])
P = Path("public/projects") / C; P.mkdir(parents=True, exist_ok=True); shutil.copy(base, P / "base.mp4"); pub, site = W / "pub", W / "site"
for d in (pub, site): shutil.rmtree(d, ignore_errors=True)
(pub / "projects").mkdir(parents=True)
for f in Path("public").iterdir():
    if f.name != "projects": subprocess.run(["cp", "-al", f, pub], check=True)
subprocess.run(["cp", "-al", P, pub / "projects"], check=True)
CLI = ["node", "node_modules/@remotion/cli/remotion-cli.js"]
subprocess.run(CLI + ["bundle", "src/index.ts", "--out-dir", site, "--public-dir", pub], check=True, stdout=subprocess.DEVNULL)
run = lambda i, a, b: subprocess.Popen(CLI + ["render", site, C, W / f"r{i}.mp4", "--muted", f"--frames={a}-{b - 1}", "--codec=h264", "--video-bitrate=24M", "--concurrency=1", "--offthreadvideo-cache-size-in-bytes=700000000", "--timeout=120000", "--browser-executable=/opt/pw-browsers/chromium"], stdout=subprocess.DEVNULL, stderr=subprocess.PIPE, text=True)
for k in range(0, len(R), 2):   # по два: три вместе не помещаются в память
    ps = [run(i, *R[i]) for i in range(k, min(k + 2, len(R)))]
    for p in ps:
        if p.wait(): sys.exit(p.stderr.read()[-800:])
TV = "scale=out_range=tv:out_color_matrix=bt709,format=yuv420p,setparams=range=tv:colorspace=bt709,"   # рендер в полном диапазоне, основа может быть в обычном: без выравнивания белый сереет
cmd, fc, seq, pos = ["ffmpeg", "-v", "error", "-y", "-i", base], "", "", 0
for i, (a, b) in enumerate(R):
    cmd += ["-i", str(W / f"r{i}.mp4")]
    if a > pos: fc += f"[0:v]{TV}trim=start_frame={pos}:end_frame={a},setpts=PTS-STARTPTS[b{i}];"; seq += f"[b{i}]"
    fc += f"[{i + 1}:v]{TV}trim=end_frame={b - a},setpts=PTS-STARTPTS[t{i}];"; seq += f"[t{i}]"; pos = b
fc += f"[0:v]{TV}trim=start_frame={pos},setpts=PTS-STARTPTS[z];" + seq + "[z]" + f"concat=n={seq.count('[') + 1}:v=1[v]"
cmd += ["-i", f"incoming/src/{N}-voice.wav"]   # звук - оригинал с ускорением, мимо обработки импорта
subprocess.run(cmd + ["-filter_complex", fc, "-map", "[v]", "-map", f"{len(R) + 1}:a", "-r", "30", "-c:v", "libx264", "-b:v", "16M", "-maxrate", "20M", "-bufsize", "32M", "-preset", "veryfast", "-pix_fmt", "yuv420p", "-colorspace", "bt709", "-color_primaries", "bt709", "-color_trc", "bt709", "-c:a", "pcm_s16le", f"out/{N}-raw.mov"], check=True)
subprocess.run([".venv/bin/python", "scripts/sfx-mix.py", f"out/{N}-raw.mov", f"reels/{N}/sfx.json", out], check=True); print("куски", R)
