"""Публикация постов Selesti Soul в Telegram-канал по расписанию.

    python scripts/telegram-post.py check            проверить бота и права в канале
    python scripts/telegram-post.py next [--dry]     опубликовать следующий пост, время которого наступило
    python scripts/telegram-post.py list             показать расписание и что уже вышло

Токен бота берётся из переменной окружения TELEGRAM_BOT_TOKEN и никуда не печатается.
Расписание — docs/selesti-soul/schedule.json: [{"at": "ГГГГ-ММ-ДДTЧЧ:ММ" (Москва),
"video": "reels/....mp4" или "image": "posts/....jpg", "caption": "..."}]. Подпись — до 1024 знаков.
За один запуск выходит не больше одного поста: самый ранний из тех, чьё время уже наступило.
Опубликованные отмечаются в docs/selesti-soul/reels-posted.json.
"""
import datetime
import json
import os
import sys
import urllib.request
import uuid
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
DOCS = ROOT / "docs" / "selesti-soul"
QUEUE = DOCS / "schedule.json"
MSK = datetime.timezone(datetime.timedelta(hours=3))
POSTED = DOCS / "reels-posted.json"
CHANNEL = os.environ.get("TELEGRAM_CHANNEL", "@selesti_soul")


def api(method, fields=None, files=None):
    token = os.environ.get("TELEGRAM_BOT_TOKEN")
    if not token:
        sys.exit("Нет переменной TELEGRAM_BOT_TOKEN")
    url = f"https://api.telegram.org/bot{token}/{method}"
    if files:
        boundary = uuid.uuid4().hex
        body = b""
        for k, v in (fields or {}).items():
            body += f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"\r\n\r\n{v}\r\n'.encode()
        for k, path in files.items():
            body += (f'--{boundary}\r\nContent-Disposition: form-data; name="{k}"; filename="{Path(path).name}"\r\n'
                     f"Content-Type: {'video/mp4' if str(path).endswith('.mp4') else 'image/jpeg'}\r\n\r\n").encode() + Path(path).read_bytes() + b"\r\n"
        body += f"--{boundary}--\r\n".encode()
        req = urllib.request.Request(url, data=body, headers={"Content-Type": f"multipart/form-data; boundary={boundary}"})
    else:
        req = urllib.request.Request(url, data=json.dumps(fields or {}).encode(), headers={"Content-Type": "application/json"})
    try:
        with urllib.request.urlopen(req, timeout=300) as r:
            data = json.loads(r.read())
    except urllib.error.HTTPError as e:
        data = json.loads(e.read() or b"{}")
    if not data.get("ok"):
        # Описание ошибки от Telegram не содержит токена.
        sys.exit(f"Telegram: {data.get('description', 'неизвестная ошибка')}")
    return data["result"]


def check():
    me = api("getMe")
    print(f"Бот: @{me['username']}")
    chat = api("getChat", {"chat_id": CHANNEL})
    print(f"Канал: {chat.get('title')} ({CHANNEL})")
    member = api("getChatMember", {"chat_id": CHANNEL, "user_id": me["id"]})
    can = member.get("status") == "administrator" and member.get("can_post_messages")
    print(f"Статус бота: {member.get('status')}, публиковать: {'да' if can else 'нет'}")
    if not can:
        sys.exit("Сделайте бота администратором канала с правом «Публикация сообщений».")


def posted():
    return json.loads(POSTED.read_text(encoding="utf-8")) if POSTED.exists() else []


def key(item):
    return item.get("video") or item.get("image")


def next_post(dry):
    queue = json.loads(QUEUE.read_text(encoding="utf-8"))
    done = {p["video"] for p in posted()}
    todo = sorted((q for q in queue if key(q) not in done), key=lambda q: q["at"])
    if not todo:
        print("Очередь пуста: все посты опубликованы.")
        return
    now = datetime.datetime.now(MSK).strftime("%Y-%m-%dT%H:%M")
    due = [q for q in todo if q["at"] <= now]
    if not due:
        print(f"Сейчас публиковать нечего: ближайший пост — {todo[0]['at']} ({key(todo[0])}).")
        return
    item = due[0]
    if len(item["caption"]) > 1024:
        sys.exit(f"Подпись длиннее 1024 знаков: {key(item)}")
    print(f"Следующий: {key(item)} на {item['at']} ({len(item['caption'])} знаков), осталось {len(todo)}")
    if dry:
        return
    if item.get("video"):
        msg = api("sendVideo", {"chat_id": CHANNEL, "caption": item["caption"], "supports_streaming": "true",
                                "width": "1080", "height": "1920"}, {"video": DOCS / item["video"]})
    else:
        msg = api("sendPhoto", {"chat_id": CHANNEL, "caption": item["caption"]}, {"photo": DOCS / item["image"]})
    log = posted() + [{"video": key(item), "message_id": msg["message_id"],
                       "date": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")}]
    POSTED.write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Опубликовано: https://t.me/{CHANNEL.lstrip('@')}/{msg['message_id']}")


def show():
    done = {p["video"] for p in posted()}
    for q in sorted(json.loads(QUEUE.read_text(encoding="utf-8")), key=lambda q: q["at"]):
        mark = "вышел" if key(q) in done else "ждёт"
        missing = "" if (DOCS / key(q)).exists() else "  НЕТ ФАЙЛА"
        print(f"{q['at']}  {mark:5}  {key(q)}  {len(q['caption'])} зн.{missing}")


if __name__ == "__main__":
    cmd = sys.argv[1] if len(sys.argv) > 1 else "check"
    if cmd == "check":
        check()
    elif cmd == "next":
        next_post("--dry" in sys.argv)
    elif cmd == "list":
        show()
    else:
        sys.exit(__doc__)
