"""Публикация постов Selesti Soul в Telegram-канал по расписанию.

    python scripts/telegram-post.py check            проверить бота и права в канале
    python scripts/telegram-post.py next [--dry]     опубликовать следующий пост, время которого наступило
    python scripts/telegram-post.py list             показать расписание и что уже вышло

Токен бота берётся из переменной окружения TELEGRAM_BOT_TOKEN и никуда не печатается.
Расписание — docs/selesti-soul/schedule.json: [{"at": "ГГГГ-ММ-ДДTЧЧ:ММ" (Москва),
"video": "reels/....mp4" или "image": "posts/....jpg" или "album": ["carousels/x/01.jpg", ...],
"caption": "..."}]. Подпись — до 1024 знаков. "album" — карусель (2–10 фото), подпись у первого фото.
За один запуск выходит не больше одного поста: самый ранний из тех, чьё время уже наступило.
Что уже вышло, скрипт определяет по публичной ленте канала: пост, чей текст уже есть в канале,
не публикуется снова. Пропущенные посты (не старше 3 суток) догоняются при следующем запуске,
не больше двух за раз. Если ленту прочитать не удалось, скрипт ничего не публикует.
docs/selesti-soul/reels-posted.json — журнал для справки (только локальные запуски).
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
    if item.get("album"):
        return str(Path(item["album"][0]).parent)
    return item.get("video") or item.get("image")


LOOKBACK_HOURS = 72  # догоняем пропущенные посты не старше 3 суток (лента канала их ещё показывает)
MAX_PER_RUN = 2       # пропущенный пост + текущий


def channel_texts():
    """Тексты последних ~20 постов из публичной ленты канала (t.me/s/...).
    Если ленту прочитать не удалось — останавливаемся: без проверки не публикуем."""
    import html as _html
    import re as _re
    url = f"https://t.me/s/{CHANNEL.lstrip('@')}"
    try:
        page = urllib.request.urlopen(urllib.request.Request(url, headers={"User-Agent": "Mozilla/5.0"}),
                                      timeout=40).read().decode("utf-8", "replace")
    except Exception as e:  # noqa: BLE001
        sys.exit(f"Не удалось прочитать ленту канала ({e}); ничего не публикую, следующий запуск догонит.")
    texts = [_html.unescape(_re.sub(r"<[^>]+>", "", _re.sub(r"<br\s*/?>", "\n", m.group(1))))
             for m in _re.finditer(r'tgme_widget_message_text[^>]*>(.*?)</div>', page, _re.S)]
    if not texts:
        sys.exit("Лента канала пустая или не распозналась; ничего не публикую, следующий запуск догонит.")
    return texts


def norm(text):
    return " ".join(text.split())[:60]


def pending(now_dt):
    """Посты, чьё время наступило (за последние LOOKBACK_HOURS), которых ещё нет в канале."""
    queue = json.loads(QUEUE.read_text(encoding="utf-8"))
    now = now_dt.strftime("%Y-%m-%dT%H:%M")
    since = (now_dt - datetime.timedelta(hours=LOOKBACK_HOURS)).strftime("%Y-%m-%dT%H:%M")
    later = sorted((q for q in queue if q["at"] > now), key=lambda q: q["at"])
    due = sorted((q for q in queue if since < q["at"] <= now), key=lambda q: q["at"])
    if due:
        published = {norm(t) for t in channel_texts()}
        due = [q for q in due if norm(q["caption"]) not in published]
    return due, later


def publish(item):
    if len(item["caption"]) > 1024:
        sys.exit(f"Подпись длиннее 1024 знаков: {key(item)}")
    if item.get("video"):
        msg = api("sendVideo", {"chat_id": CHANNEL, "caption": item["caption"], "supports_streaming": "true",
                                "width": "1080", "height": "1920"}, {"video": DOCS / item["video"]})
    elif item.get("album"):
        photos = item["album"]
        if not 2 <= len(photos) <= 10:
            sys.exit(f"В карусели должно быть 2–10 фото: {key(item)}")
        media = [{"type": "photo", "media": f"attach://p{i}"} for i in range(len(photos))]
        media[0]["caption"] = item["caption"]
        res = api("sendMediaGroup", {"chat_id": CHANNEL, "media": json.dumps(media, ensure_ascii=False)},
                  {f"p{i}": DOCS / f for i, f in enumerate(photos)})
        msg = res[0]
    else:
        msg = api("sendPhoto", {"chat_id": CHANNEL, "caption": item["caption"]}, {"photo": DOCS / item["image"]})
    log = posted() + [{"video": key(item), "message_id": msg["message_id"],
                       "date": datetime.datetime.now(datetime.timezone.utc).isoformat(timespec="seconds")}]
    POSTED.write_text(json.dumps(log, ensure_ascii=False, indent=1), encoding="utf-8")
    print(f"Опубликовано: {key(item)} (по плану {item['at']}) → https://t.me/{CHANNEL.lstrip('@')}/{msg['message_id']}")


def next_post(dry):
    # Состояние не хранится в git: плановые сессии не могут в него писать.
    # Что уже вышло — определяется по ленте канала; пропущенное догоняется.
    now_dt = datetime.datetime.now(MSK).replace(tzinfo=None)
    due, later = pending(now_dt)
    if not due:
        if later:
            print(f"Сейчас публиковать нечего: ближайший пост — {later[0]['at']} ({key(later[0])}).")
        else:
            print("Очередь пуста: все посты опубликованы.")
        return
    batch = due[:MAX_PER_RUN]
    for item in batch:
        print(f"К публикации: {key(item)} по плану {item['at']} ({len(item['caption'])} знаков)")
    if len(due) > len(batch):
        print(f"Ещё {len(due) - len(batch)} пропущенных догонит следующий запуск.")
    if dry:
        return
    for item in batch:
        publish(item)
    print(f"Впереди по расписанию: {len(later)}")


def show():
    done = {p["video"] for p in posted()}
    for q in sorted(json.loads(QUEUE.read_text(encoding="utf-8")), key=lambda q: q["at"]):
        mark = "вышел" if key(q) in done else "ждёт"
        files = q.get("album") or [key(q)]
        missing = "" if all((DOCS / f).exists() for f in files) else "  НЕТ ФАЙЛА"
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
