"""Подготовка ролика в стиле «Мотивация»: голос за кадром + природная съёмка.

Шаги по порядку (папка проекта — public/projects/<имя>, в git не уходит):

    python scripts/motivation.py clips  <имя> клип1.mov клип2.mov ...
        клипы → h264/<клип>.mp4: 1080×1920, 30 к/с, без звука, поворот iPhone учтён
    python scripts/motivation.py sheet  <имя>
        лист кадров по секундам с таймкодами — чтобы выбрать отрезки и крупные планы
    python scripts/motivation.py voice  <имя> озвучка.m4a --keep 1.25:80.35 --keep 85.9:90.4
        оставить нужные куски (дубли, оговорки вырезать), громкость −16 LUFS → voice-edited.wav
    python scripts/motivation.py words  <имя> [--model medium] [--prompt "подсказка"]
        распознать смонтированный голос → words.json (время каждого слова)
    python scripts/motivation.py titles <имя> titles.txt
        исправленный текст титров → titles.json: время каждого слова по распознаванию
    python scripts/motivation.py music  <имя> --seconds 84.8
        тихая фоновая подложка (синтезирована, своя) −31 LUFS → music.wav

titles.txt — по титру на строку, строки титра через « / ». Разметка:
    ?  в начале строки — вопрос: крупнее и проявляется медленнее;
    !  в начале строки — вопрос-вставка: стоп-кадр с размытием и большой «?»
       (2–3 раза за ролик);
    *слова* — выделение бежевой плашкой (6–8 раз за ролик).

    можно построить жизнь, / которая всем кажется хорошей
    и однажды обнаружить, / что в ней почти *нет вас*
    ! а чего же / я сама хочу?

Текст в titles.txt — уже исправленный: ошибки распознавания правятся здесь, а
время слов скрипт находит сам, сопоставляя текст с распознанной речью.
Правила стиля — MONTAGE_RULES.md, «Стиль „Мотивация“».
"""
import argparse
import difflib
import json
import re
import subprocess
import sys
import wave
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]


def project(name):
    folder = ROOT / "public" / "projects" / name
    folder.mkdir(parents=True, exist_ok=True)
    return folder


def run(args):
    p = subprocess.run([str(a) for a in args], capture_output=True, text=True, encoding="utf-8", errors="replace")
    if p.returncode:
        raise RuntimeError(p.stderr[-3000:])
    return p


def duration(path):
    return float(run(["ffprobe", "-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", path]).stdout)


# --- клипы ---------------------------------------------------------------
def cmd_clips(a):
    out = project(a.name) / "h264"
    out.mkdir(exist_ok=True)
    for src in map(Path, a.files):
        target = out / f"{src.stem}.mp4"
        run(["ffmpeg", "-v", "error", "-y", "-i", src, "-an",
             "-vf", "scale=1080:1920:force_original_aspect_ratio=increase,crop=1080:1920,fps=30,format=yuv420p",
             "-c:v", "libx264", "-preset", "veryfast", "-crf", "18", "-movflags", "+faststart", target])
        print(f"   {target.name}  {duration(target):.2f} с", flush=True)


def cmd_sheet(a):
    folder = project(a.name)
    clips = sorted((folder / "h264").glob("*.mp4"))
    if not clips:
        raise RuntimeError("Сначала: motivation.py clips")
    strips = []
    for clip in clips:
        strip = folder / "sheet" / f"{clip.stem}.png"
        strip.parent.mkdir(exist_ok=True)
        text = f"{clip.stem}  %{{pts\\:hms}}"
        run(["ffmpeg", "-v", "error", "-y", "-i", clip, "-vf",
             f"fps=1,scale=150:-2,drawtext=text='{text}':x=4:y=4:fontsize=13:fontcolor=yellow:box=1:boxcolor=black@0.6,tile=14x1:padding=3",
             "-frames:v", "1", strip])
        strips.append(strip)
    sheet = folder / "sheet.png"
    inputs = sum((["-i", s] for s in strips), [])
    run(["ffmpeg", "-v", "error", "-y", *inputs, "-filter_complex", f"vstack=inputs={len(strips)}" if len(strips) > 1 else "null", sheet])
    print(f"ГОТОВО: {sheet}")


# --- голос ---------------------------------------------------------------
def cmd_voice(a):
    folder = project(a.name)
    keeps = [tuple(map(float, k.split(":"))) for k in a.keep] or [(0.0, duration(a.file))]
    parts, labels = [], []
    for i, (s, e) in enumerate(keeps):
        # Короткие затухания на стыке — без щелчков, согласные не съедаются.
        parts.append(f"[0:a]atrim={s}:{e},asetpts=PTS-STARTPTS,afade=t=in:d=0.02,afade=t=out:st={e - s - 0.03:.3f}:d=0.03[p{i}]")
        labels.append(f"[p{i}]")
    chain = ";".join(parts) + ";" + "".join(labels) + f"concat=n={len(keeps)}:v=0:a=1,aformat=channel_layouts=mono"
    target = f"I={a.lufs}:TP=-1.5:LRA=11"
    probe = run(["ffmpeg", "-hide_banner", "-i", a.file, "-filter_complex", f"{chain},loudnorm={target}:print_format=json", "-f", "null", "-"]).stderr
    m = json.loads(probe[probe.rindex("{"):probe.rindex("}") + 1])
    measured = (f"measured_I={m['input_i']}:measured_TP={m['input_tp']}:measured_LRA={m['input_lra']}"
                f":measured_thresh={m['input_thresh']}:offset={m['target_offset']}")
    out = folder / "voice-edited.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", a.file, "-filter_complex",
         f"{chain},loudnorm={target}:{measured}:linear=true,aresample=48000", "-ac", "1", out])
    print(f"ГОТОВО: {out}  {duration(out):.2f} с, было {float(m['input_i']):.1f} LUFS → {a.lufs} LUFS")


# --- слова ---------------------------------------------------------------
def cmd_words(a):
    folder = project(a.name)
    from faster_whisper import WhisperModel

    model = WhisperModel(a.model, device="cpu", compute_type="int8", download_root=str(ROOT / ".models"))
    segments, _ = model.transcribe(str(folder / "voice-edited.wav"), language="ru", beam_size=5,
                                   word_timestamps=True, initial_prompt=a.prompt or None)
    words = []
    for s in segments:
        print(f"{s.start:6.2f}-{s.end:6.2f} {s.text}", flush=True)
        words += [{"start": round(w.start, 2), "end": round(w.end, 2), "word": w.word.strip(), "p": round(w.probability, 2)} for w in s.words]
    (folder / "words.json").write_text(json.dumps(words, ensure_ascii=False, indent=0), encoding="utf-8")
    print(f"ГОТОВО: {folder / 'words.json'}  {len(words)} слов")


# --- титры ---------------------------------------------------------------
def norm(word):
    return re.sub(r"[^\wё-]", "", word.lower()).replace("ё", "е").strip("-")


def cmd_titles(a):
    folder = project(a.name)
    words = json.loads((folder / "words.json").read_text(encoding="utf-8"))
    seconds = a.seconds or (words[-1]["end"] + 1.2)
    titles = []
    for raw in Path(a.text).read_text(encoding="utf-8").splitlines():
        raw = raw.strip()
        if not raw:
            continue
        freeze = raw.startswith("!")
        question = freeze or raw.startswith("?")
        lines = [l.split() for l in raw.lstrip("!?").strip().split(" / ")]
        titles.append({"question": question, "freeze": freeze, "lines": lines})
    # *слова* — выделение: звёздочки снимаются, слово получает отметку.
    marks, marking = [], False
    for t in titles:
        for line in t["lines"]:
            for j, tok in enumerate(line):
                opens, closes = tok.startswith("*"), "*" in tok[1:]
                marks.append(marking or opens)
                marking = (marking or opens) and not closes
                line[j] = tok.replace("*", "")
    tokens = [w for t in titles for line in t["lines"] for w in line]
    # Сопоставление всего текста с распознанной речью: совпавшие слова берут
    # своё время, остальные — между соседями (исправленные места тоже).
    matcher = difflib.SequenceMatcher(None, [norm(w) for w in tokens], [norm(w["word"]) for w in words], autojunk=False)
    times = [None] * len(tokens)
    for block in matcher.get_matching_blocks():
        for k in range(block.size):
            times[block.a + k] = words[block.b + k]["start"]
    known = [i for i, x in enumerate(times) if x is not None]
    if not known:
        raise RuntimeError("Текст титров не совпал с распознанной речью")
    for i in range(len(times)):
        if times[i] is None:
            left = max((k for k in known if k < i), default=None)
            right = min((k for k in known if k > i), default=None)
            if left is None:
                times[i] = times[right]
            elif right is None:
                times[i] = times[left] + 0.3 * (i - left)
            else:
                times[i] = times[left] + (times[right] - times[left]) * (i - left) / (right - left)
    for i in range(1, len(times)):
        times[i] = max(times[i], times[i - 1])
    out, k = [], 0
    for t in titles:
        lines = []
        for line in t["lines"]:
            lines.append([{"w": w, "t": round(times[k + j], 2), **({"m": True} if marks[k + j] else {})} for j, w in enumerate(line)])
            k += len(line)
        out.append({"start": lines[0][0]["t"], "question": t["question"], **({"freeze": True} if t["freeze"] else {}), "lines": lines})
    for i, t in enumerate(out):
        t["end"] = out[i + 1]["start"] if i + 1 < len(out) else round(seconds, 2)
    out[0]["start"] = 0.0
    matched = len(known) / len(tokens)
    target = Path(a.out) if a.out else folder / "titles.json"
    target.write_text(json.dumps(out, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"ГОТОВО: {target}  {len(out)} титров, совпало с речью {matched:.0%} слов")
    if matched < 0.8:
        print("Совпало меньше 80 %: проверьте текст titles.txt и распознавание (words.json)")


# --- музыка --------------------------------------------------------------
def cmd_music(a):
    import numpy as np

    folder = project(a.name)
    SR, D = 48000, a.seconds
    n = int(SR * D)
    t = np.arange(n) / SR
    rng = np.random.default_rng(a.seed)
    hz = lambda m: 440.0 * 2 ** ((m - 69) / 12)
    # Am – F – C – G по 8 с; аккорды перетекают с перекрытием 2 с.
    chords = [[57, 60, 64, 69], [53, 57, 60, 65], [48, 55, 60, 64], [55, 59, 62, 67]]
    CH = 8.0
    pad = np.zeros((2, n))
    for k in range(int(D // CH) + 2):
        notes = chords[k % 4]
        s, e = k * CH - 2.0, (k + 1) * CH + 2.0
        i0, i1 = max(0, int(s * SR)), min(n, int(e * SR))
        if i0 >= i1:
            continue
        tt = t[i0:i1]
        env = np.sin(np.clip((tt - s) / 3.0, 0, 1) * np.clip((e - tt) / 3.0, 0, 1) * np.pi / 2) ** 2
        for j, m in enumerate(notes):
            for side, det in ((0, -0.12), (1, 0.12)):
                ph = rng.uniform(0, 2 * np.pi)
                f = hz(m) + det
                pad[side, i0:i1] += (np.sin(2 * np.pi * f * tt + ph) + 0.25 * np.sin(4 * np.pi * f * tt + ph)) * env * (0.9 if j == 0 else 0.6)
        pad[:, i0:i1] += 0.5 * np.sin(2 * np.pi * hz(notes[0] - 12) * tt) * env
    pad *= 0.85 + 0.15 * np.sin(2 * np.pi * t / 11.0)
    # Редкие мягкие ноты по звукам аккорда.
    pluck = np.zeros((2, n))
    for k in range(int(D / 2.0)):
        start = k * 2.0 + 1.0
        if start > D - 3 or rng.random() < 0.35:
            continue
        f = hz(chords[int(start // CH) % 4][rng.integers(1, 4)] + 12)
        i0 = int(start * SR)
        i1 = min(n, i0 + int(3.5 * SR))
        tt = np.arange(i1 - i0) / SR
        v = (np.sin(2 * np.pi * f * tt) + 0.3 * np.sin(4 * np.pi * f * tt) * np.exp(-tt * 3)) * np.exp(-tt * 1.4) * np.clip(tt / 0.01, 0, 1)
        pan = rng.uniform(0.3, 0.7)
        pluck[0, i0:i1] += v * (1 - pan) * 0.9
        pluck[1, i0:i1] += v * pan * 0.9
    mix = pad / np.abs(pad).max() * 0.6 + pluck / max(1e-9, np.abs(pluck).max()) * 0.35
    raw = folder / "music-raw.wav"
    with wave.open(str(raw), "wb") as w:
        w.setnchannels(2)
        w.setsampwidth(2)
        w.setframerate(SR)
        w.writeframes((np.clip(mix.T / np.abs(mix).max() * 0.7, -1, 1) * 32767).astype(np.int16).tobytes())
    # Тёплый тембр, «комната», плавные вход и выход — средствами ffmpeg.
    out = folder / "music.wav"
    run(["ffmpeg", "-v", "error", "-y", "-i", raw, "-af",
         f"lowpass=f=2500,aecho=0.8:0.5:31|47|71|113|173:0.35|0.3|0.25|0.2|0.15,afade=t=in:d=3,afade=t=out:st={D - 4:.2f}:d=4,"
         f"loudnorm=I={a.lufs}:TP=-9:LRA=7,aresample=48000", out])
    raw.unlink()
    print(f"ГОТОВО: {out}  {D:.1f} с, {a.lufs} LUFS")


def main():
    ap = argparse.ArgumentParser(description="Стиль «Мотивация»: подготовка материалов")
    sub = ap.add_subparsers(dest="cmd", required=True)
    p = sub.add_parser("clips"); p.add_argument("name"); p.add_argument("files", nargs="+"); p.set_defaults(fn=cmd_clips)
    p = sub.add_parser("sheet"); p.add_argument("name"); p.set_defaults(fn=cmd_sheet)
    p = sub.add_parser("voice"); p.add_argument("name"); p.add_argument("file")
    p.add_argument("--keep", action="append", default=[], help="оставить отрезок начало:конец, секунды исходника")
    p.add_argument("--lufs", type=float, default=-16); p.set_defaults(fn=cmd_voice)
    p = sub.add_parser("words"); p.add_argument("name"); p.add_argument("--model", default="medium")
    p.add_argument("--prompt", default=""); p.set_defaults(fn=cmd_words)
    p = sub.add_parser("titles"); p.add_argument("name"); p.add_argument("text")
    p.add_argument("--seconds", type=float, help="длина ролика; по умолчанию конец речи + 1,2 с")
    p.add_argument("--out", help="куда записать titles.json"); p.set_defaults(fn=cmd_titles)
    p = sub.add_parser("music"); p.add_argument("name"); p.add_argument("--seconds", type=float, required=True)
    p.add_argument("--lufs", type=float, default=-31); p.add_argument("--seed", type=int, default=7); p.set_defaults(fn=cmd_music)
    a = ap.parse_args()
    try:
        a.fn(a)
    except Exception as error:
        print(f"НЕ ВЫПОЛНЕНО: {error}", file=sys.stderr)
        sys.exit(1)


if __name__ == "__main__":
    main()
