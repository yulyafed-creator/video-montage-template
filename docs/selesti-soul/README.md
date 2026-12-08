# Selesti Soul

- `reels-style.md` — стиль рилс «Ритуал»: цвет, шрифты, сетка, движение, 6 шаблонов, хуки, материалы, что доснять.
- `posts-week.md` — контент-план и готовые тексты на 8–14 декабря 2026.
- `competitors.md` — аудит канала и сайта бренда, 12 конкурентов, выводы.
- `frames/` — кадры-образцы стиля (`frames-source.html` — исходник: фото бренда, сток Mixkit, шрифты из `public/fonts`; картинки для исходника не в git).

Сток Mixkit скачан в `public/projects/selesti-style/stock` (папка проектов в git не уходит), источники — в `SOURCES.md` там же.

## Рилс (Remotion)

Код стиля — `src/ritual` (`kit.tsx` — фоны, дым, пыль, текст, карточки; `timeline.tsx` — склейки по долям такта), ролики — `src/ritual/reels`, композиции `Selesti-1-Stones`, `Selesti-2-Request`, `Selesti-3-Handmade`, `Selesti-4-StoneOfDay`.

Материалы — `public/projects/selesti` (в git не уходят): `photo/` (фотосессия 0045–0124 и каталог IMG_8207/8210/8247/8597/8600/8605 с Диска), `video/` (IMG_8631/8632/8656/8801, перекодированы в 1080×1920), `stock/` (Mixkit, источники в `stock/SOURCES.md`), `music/` (Mixkit Stock Music Free License: Relaxation 05 — Lily J; Valley Sunset — Alejandro Magaña; Just Chill — Ahjay Stelino; Yoga Song — Arulo).

## Автопубликация в Telegram

`scripts/telegram-post.py` публикует посты из `schedule.json` в @selesti_soul: видео (`reels/`) или картинка (`posts/`) с текстом до 1024 знаков, в указанное время по Москве. Запуск по расписанию — дважды в день, 10:30 и 19:30; за запуск выходит не больше одного поста. Что уже вышло — `reels-posted.json`. Токен бота — переменная окружения `TELEGRAM_BOT_TOKEN`.

Картинки к текстовым постам — композиция `Ritual-PostCard` (1080×1350), параметры каждой — поле `card` в `schedule.json`.
