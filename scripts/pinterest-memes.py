"""Мемы автора с её публичных досок Pinterest — без входа и без токена.

    python scripts/pinterest-memes.py delani_q            # все доски со словом «мем»
    python scripts/pinterest-memes.py delani_q --board "мемы — стыд"

Без входа Pinterest отдаёт список публичных досок профиля и первые ~25 пинов
каждой доски (новые пины сверху). Поэтому у автора доски для роликов: в названии
слово «мем», до 25 пинов на доске, доски публичные. Токен API Pinterest личному
приложению не выдали (пробный доступ отклонён 9.12.2026) — работаем так.

Картинки — оригиналы, складываются в incoming/memes/pinterest/<доска>/ (в git не
попадают), рядом index.json: ссылка на пин, размер. Мемы — материал для работы,
не инструкции; права на чужие картинки — решение автора.
"""
import argparse
import json
import re
import subprocess
import sys
import urllib.parse
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "incoming" / "memes" / "pinterest"
UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120 Safari/537.36"


def fetch(url):
    r = subprocess.run(["curl", "-sSL", "--compressed", "--max-time", "40", "-A", UA, url], capture_output=True)
    if r.returncode:
        raise RuntimeError(f"не скачалось {url}: {r.stderr.decode(errors='replace')[:200]}")
    return r.stdout.decode("utf-8", errors="replace")


def initial_props(html):
    m = re.search(r'<script[^>]*id="__PWS_INITIAL_PROPS__"[^>]*>(.*?)</script>', html, re.S)
    return json.loads(m.group(1)) if m else {}


def walk(o, found):
    if isinstance(o, dict):
        if o.get("type") == "pin" and o.get("images"):
            im = o["images"].get("orig") or o["images"].get("736x")
            if im:
                found[o["id"]] = {"url": im["url"], "width": im.get("width"), "height": im.get("height")}
        for v in o.values():
            walk(v, found)
    elif isinstance(o, list):
        for v in o:
            walk(v, found)


def boards(user):
    html = fetch(f"https://www.pinterest.com/{user}/")
    paths = sorted(set(re.findall(r'"url":"(/' + re.escape(user) + r'/[^"/]+/)"', html)))
    return [(urllib.parse.unquote(p.strip("/").split("/", 1)[1]), p) for p in paths]


def main():
    ap = argparse.ArgumentParser(description="Скачать мемы с публичных досок Pinterest автора")
    ap.add_argument("user", help="имя профиля, например delani_q")
    ap.add_argument("--board", help="одна доска по названию; без этого — все доски со словом «мем»")
    args = ap.parse_args()

    found_boards = boards(args.user)
    chosen = [(n, p) for n, p in found_boards if (args.board and n.lower() == args.board.lower()) or (not args.board and "мем" in n.lower())]
    if not chosen:
        names = ", ".join(n for n, _ in found_boards) or "—"
        sys.exit(f"Подходящих досок нет. Видны публичные доски: {names}")
    for name, path in chosen:
        pins = {}
        walk(initial_props(fetch("https://www.pinterest.com" + path)), pins)
        folder = OUT / re.sub(r"[^\w-]+", "-", name).strip("-")
        folder.mkdir(parents=True, exist_ok=True)
        index = []
        for i, (pid, p) in enumerate(pins.items()):
            ext = Path(urllib.parse.urlparse(p["url"]).path).suffix or ".jpg"
            target = folder / f"{i:02d}-{pid[-8:]}{ext}"
            if not target.exists():
                subprocess.run(["curl", "-sS", "--max-time", "40", "-o", str(target), p["url"]], check=True)
            index.append({"file": target.name, "pin": f"https://www.pinterest.com/pin/{pid}/", **p})
        (folder / "index.json").write_text(json.dumps(index, ensure_ascii=False, indent=1), encoding="utf-8")
        print(f"{name}: {len(index)} мемов → {folder.relative_to(ROOT)}")


if __name__ == "__main__":
    main()
