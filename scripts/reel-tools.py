"""Помощники для ролика с говорящей головой: паузы, видео и голос, слова, кадр, сток, проверка титров.

Папка проекта — public/projects/<имя> (в git не уходит). Шаги по порядку:

    python scripts/reel-tools.py pauses  исходник.mp4
        паузы речи — чтобы выбрать, что оставить (--keep)
    python scripts/reel-tools.py prepare <имя> исходник.mp4 --keep 1.45:21.95 --keep 22.3:38.98
        вырезать паузы: edited.mp4 (1080×1920, 30 к/с, без звука) и voice.wav (−16 LUFS)
    python scripts/reel-tools.py words   <имя>
        распознать voice.wav (Whisper medium) → words.json, время каждого слова
    python scripts/reel-tools.py face    <имя>
        где в кадре лицо → готовый блок FRAMING для композиции
    python scripts/reel-tools.py mixkit  массаж=massage медитация=meditation ...
        список бесплатных видео Mixkit по темам: id и описание
    python scripts/reel-tools.py stock   <имя> 32056 4513 ...
        скачать выбранные видео Mixkit в stock/ и записать источник в SOURCES.md
    python scripts/reel-tools.py safe    <композиция> --seconds 43.1
        проверить, что все титры внутри безопасной зоны (MONTAGE_RULES.md)

Своё видео вставок (например, сеанс автора) кладётся в папку проекта как есть.
Сама композиция — src/local/<имя>/*.tsx; проверка safe работает с любой
композицией, у которой есть проп textOnly (только титры на зелёном фоне).
"""
import argparse
import datetime
import html
import json
import os
import re
import subprocess
import sys
import tempfile
import urllib.request
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
# Безопасная зона для 1080×1920 (MONTAGE_RULES.md): ниже NOTCH_Y — только левее NOTCH_X.
SAFE = {"left": 72, "right": 1016, "top": 234, "bottom": 1600, "notch_y": 1348, "notch_x": 862}


def project(name):
    folder = ROOT / "public" / "projects" / name
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def run(args, **kw):
    p = subprocess.run([str(a) for a in args], capture_output=True, text=True, encoding="utf-8", errors="replace", **kw)
    if p.returncode:
        raise RuntimeError(p.stderr[-3000:])
    return p


def duration(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).stdout)


def cmd_pauses(a):
    err = run(["ffmpeg", "-hide_banner", "-i", a.file, "-af", f"silencedetect=n={a.db}dB:d={a.min}", "-f", "null", "-"]).stderr
    starts = [float(x) for x in re.findall(r"silence_start: ([\d.]+)", err)]
    ends = [float(x) for x in re.findall(r"silence_end: ([\d.]+)", err)]
    print(f"длина {duration(a.file):.2f} с; паузы тише {a.db} dB дольше {a.min} с:")
    for s, e in zip(starts, ends + [None] * (len(starts) - len(ends))):
        print(f"   {s:7.2f} – {e if e is not None else 'конец':>7}" + (f"  ({e - s:.2f} с)" if e else ""))


def cmd_prepare(a):
    folder = project(a.name)
    keeps = [tuple(map(float, k.split(":"))) for k in a.keep] or [(0.0, duration(a.file))]
    parts, labels = [], []
    for i, (s, e) in enumerate(keeps):
        parts.append(f"[0:v]trim={s}:{e},setpts=PTS-STARTPTS[v{i}];"
                     f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={e - s - 0.03:.3f}:d=0.03[a{i}]")
        labels.append(f"[v{i}][a{i}]")
    graph = ";".join(parts) + ";" + "".join(labels) + f"concat=n={len(keeps)}:v=1:a=1[v][a]"
    video = folder / "edited.mp4"
    raw = folder / "voice-raw.wav"
    # Один проход, два файла: видео без звука и голос для нормализации.
    run(["ffmpeg", "-v", "error", "-y", "-i", a.file, "-filter_complex",
         graph + ";[v]scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p[vo]",
         "-map", "[vo]", "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", video,
         "-map", "[a]", "-ac", "1", "-ar", "48000", raw])
    # Громкость в два прохода: замер, затем точная нормализация.
    target = f"I={a.lufs}:TP=-1.5:LRA=11"
    probe = run(["ffmpeg", "-hide_banner", "-i", raw, "-af", f"loudnorm={target}:print_format=json", "-f", "null", "-"]).stderr
    m = json.loads(probe[probe.rindex("{"):probe.rindex("}") + 1])
    measured = (f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
                f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    voice = folder / "voice.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af", f"loudnorm={target}:{measured}:linear=true,aresample=48000", voice])
    raw.unlink()
    print(f"ГОТОВО: {video.name} и {voice.name}, {duration(video):.2f} с; голос было {float(m['input_i']):.1f} → {a.lufs} LUFS")


def cmd_words(a):
    folder = project(a.name)
    from faster_whisper import WhisperModel

    model = WhisperModel(a.model, device="cpu", compute_type="int8", download_root=str(ROOT / ".models"))
    segments, _ = model.transcribe(str(folder / "voice.wav"), language="ru", beam_size=5, word_timestamps=True)
    words = []
    for s in segments:
        print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}", flush=True)
        words += [{"start": round(w.start, 2), "end": round(w.end, 2), "word": w.word.strip()} for w in s.words]
    (folder / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"ГОТОВО: words.json, {len(words)} слов")


def cmd_face(a):
    import cv2

    folder = project(a.name)
    cap = cv2.VideoCapture(str(folder / "edited.mp4"))
    total = int(cap.get(cv2.CAP_PROP_FRAME_COUNT))
    cascade = cv2.CascadeClassifier(cv2.data.haarcascades + "haarcascade_frontalface_default.xml")
    xs, ys, sizes = [], [], []
    for i in range(0, total, 45):
        cap.set(cv2.CAP_PROP_POS_FRAMES, i)
        ok, frame = cap.read()
        if not ok:
            continue
        found = cascade.detectMultiScale(cv2.cvtColor(frame, cv2.COLOR_BGR2GRAY), 1.1, 6, minSize=(160, 160))
        if len(found):
            x, y, w, h = max(found, key=lambda r: r[2])
            xs.append(x + w / 2); ys.append(y + h / 2); sizes.append(w)
    if not xs:
        raise RuntimeError("Лицо не найдено: кадр задать вручную")
    med = lambda v: sorted(v)[len(v) // 2]
    fx, fy, size = med(xs), med(ys), med(sizes)
    print(f"лицо: x≈{fx:.0f}, y≈{fy:.0f}, размер≈{size:.0f} px ({len(xs)} кадров)")
    # Голова небольшая: общий 1,05, средний 1,14; фокус чуть ниже лица — над головой воздух.
    print("const FRAMING = {")
    print(f"  far: {{ zoom: 1.05, focus: [{fx:.0f}, {fy + 190:.0f}] }},")
    print(f"  mid: {{ zoom: 1.14, focus: [{fx:.0f}, {fy + 150:.0f}] }},")
    print("};")


def fetch(url):
    req = urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0 (video-montage-template)"})
    with urllib.request.urlopen(req, timeout=60) as r:
        return r.read()


def cmd_mixkit(a):
    for pair in a.topics:
        label, _, tag = pair.partition("=")
        tag = tag or label
        page = fetch(f"https://mixkit.co/free-stock-video/{tag}/").decode("utf-8", "replace")
        print(f"\n# {label} ({tag})")
        for vid, alt in re.findall(r'data-item-grid--video-player-item-id-value="(\d+)".*?alt="([^"]*)"', page, re.S):
            print(f"   {vid:>7}  {html.unescape(alt)}")


def cmd_stock(a):
    folder = project(a.name) / "stock"
    folder.mkdir(exist_ok=True)
    sources = folder / "SOURCES.md"
    if not sources.exists():
        sources.write_text("# Видео для вставок\n\nИсточник — Mixkit (mixkit.co), лицензия Mixkit Free License: бесплатное\n"
                           "использование в своих видео, в том числе коммерческих; распространять файлы как\nсток нельзя.\n\n"
                           "| Файл | Ролик Mixkit | Скачано |\n|---|---|---|\n", encoding="utf-8")
    today = datetime.date.today().isoformat()
    for vid in a.ids:
        for q in ("1080", "720"):
            try:
                data = fetch(f"https://assets.mixkit.co/videos/{vid}/{vid}-{q}.mp4")
            except Exception:
                continue
            (folder / f"{vid}.mp4").write_bytes(data)
            size = run(["ffprobe", "-v", "error", "-select_streams", "v:0", "-show_entries", "stream=width,height", "-of", "csv=p=0", folder / f"{vid}.mp4"]).stdout.strip()
            with sources.open("a", encoding="utf-8") as f:
                f.write(f"| {vid}.mp4 | id {vid}, {q}p, {size} | {today} |\n")
            print(f"   {vid}.mp4  {q}p  {size.replace(',', '×')}")
            break
        else:
            print(f"   {vid}: не найдено")


def cmd_safe(a):
    import cv2
    import numpy as np

    out = Path(tempfile.mkdtemp(prefix="reel-safe-"))
    frames = list(range(0, int(a.seconds * 30), 10))
    env = {**os.environ, "RENDER_PROPS": json.dumps({"textOnly": True})}
    run(["node", ROOT / "scripts" / "render-frames.cjs", a.composition, out, *frames], cwd=ROOT, env=env)
    bad = 0
    for path in sorted(out.glob("frame-*.png")):
        g = cv2.imread(str(path)).astype(int)
        mask = (np.abs(g[:, :, 0]) + np.abs(g[:, :, 1] - 255) + np.abs(g[:, :, 2])) > 60
        ys, xs = np.where(mask)
        if not len(xs):
            continue
        problems = [name for name, hit in (
            ("левее зоны", xs.min() < SAFE["left"]), ("правее зоны", xs.max() > SAFE["right"]),
            ("выше зоны", ys.min() < SAFE["top"]), ("ниже зоны", ys.max() > SAFE["bottom"]),
            ("под кнопками справа", mask[SAFE["notch_y"]:, SAFE["notch_x"]:].any())) if hit]
        if problems:
            bad += 1
            t = int(path.stem.split("-")[1]) / 30
            print(f"   {t:6.2f} с: {', '.join(problems)} (x {xs.min()}–{xs.max()}, y {ys.min()}–{ys.max()})")
    print(f"Проверено кадров: {len(frames)}, с нарушениями: {bad}")
    sys.exit(1 if bad else 0)


def main():
    ap = argparse.ArgumentParser(description="Помощники для ролика с говорящей головой")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("pauses"); p.add_argument("file"); p.add_argument("--db", type=float, default=-45)
    p.add_argument("--min", type=float, default=0.3); p.set_defaults(fn=cmd_pauses)
    p = sub.add_parser("prepare"); p.add_argument("name"); p.add_argument("file")
    p.add_argument("--keep", action="append", default=[], help="оставить отрезок начало:конец, секунды исходника")
    p.add_argument("--lufs", type=float, default=-16); p.set_defaults(fn=cmd_prepare)
    p = sub.add_parser("words"); p.add_argument("name"); p.add_argument("--model", default="medium"); p.set_defaults(fn=cmd_words)
    p = sub.add_parser("face"); p.add_argument("name"); p.set_defaults(fn=cmd_face)
    p = sub.add_parser("mixkit"); p.add_argument("topics", nargs="+", help="метка=тег-mixkit или просто тег"); p.set_defaults(fn=cmd_mixkit)
    p = sub.add_parser("stock"); p.add_argument("name"); p.add_argument("ids", nargs="+"); p.set_defaults(fn=cmd_stock)
    p = sub.add_parser("safe"); p.add_argument("composition"); p.add_argument("--seconds", type=float, required=True); p.set_defaults(fn=cmd_safe)
    a = ap.parse_args()
    try:
        a.fn(a)
    except Exception as error:
        print(f"НЕ ВЫПОЛНЕНО: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
