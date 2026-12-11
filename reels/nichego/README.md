# «Мы боимся не провала, а своего успеха»

Пересборка опубликованного ролика (YouTube Shorts) в нашем стиле. Исходник монтажа автора не сохранился; автор выгрузила чистую версию без текста (4K, 60,5 с) — `incoming/nichego/clip1.mov` (в git не попадает), копия H.264 `clip1-h264.mp4`.

- `keep.json` — ролик целиком, без вырезания пауз (монтаж автора уже готов).
- `words-author.json` — текст по старым субтитрам автора («от тебя», «не успеха?», «как быть собой»), акценты: неудачи, получится, ширмой, заметнее, саботируем, хороша.
- `dark-captions.txt` — бежевые экраны (монтажная шкала): субтитры тёмные без тени.
- `memes.json` — мемы с досок автора: «О нет» (будущее зависит от меня), «какие ко мне вопросы», «я чудовище» (личные границы), «не дай никому гасить твои блестяшки».

Сборка:

    .venv/bin/python scripts/import-video.py incoming/nichego/clip1-h264.mp4 --transcript reels/nichego/words-author.json --keep reels/nichego/keep.json --memes reels/nichego/memes.json --dark-captions "$(cat reels/nichego/dark-captions.txt)" --hook "мы боимся не провала, / а своего *успеха*" --hook-until 7.4

v1 (11.12.2026). На 44–51 с в кадре ноутбук с логотипом Warner Bros. — показано автору.

v2 (11.12.2026): речь ускорена в 1,1 раза (`clip1-fast.mp4`: `setpts=PTS/1.1`, `atempo=1.1` — тон голоса тот же), весь ролик сжат равномерно, бежевые экраны укоротились вместе с фразами. Файлы для ускоренной версии: `words-fast.json`, `keep-fast.json`, `memes-fast.json`, `dark-captions-fast.txt`, `inserts.json`. Первый бежевый экран: «придётся стать ЗАМЕТНЕЕ» — графика на весь экран (луч на одну фигурку из ряда, `SpotlightWord`), затем список с галочками «брать больше денег / выбирать по-другому / выдерживать чужую зависть и недовольство» (`Checklist`), субтитры на это время скрыты.

    ffmpeg -i incoming/nichego/clip1-h264.mp4 -filter_complex "[0:v]setpts=PTS/1.1[v];[0:a]atempo=1.1[a]" -map "[v]" -map "[a]" -r 30 -c:v libx264 -crf 17 -pix_fmt yuv420p -c:a aac -b:a 192k incoming/nichego/clip1-fast.mp4
    .venv/bin/python scripts/import-video.py incoming/nichego/clip1-fast.mp4 --transcript reels/nichego/words-fast.json --keep reels/nichego/keep-fast.json --memes reels/nichego/memes-fast.json --inserts reels/nichego/inserts.json --dark-captions "$(cat reels/nichego/dark-captions-fast.txt)" --hook "мы боимся не провала, / а своего *успеха*" --hook-until 6.73

v3 (11.12.2026): речь 1,2× и чистка звука (`clip1-fast12.mp4`: `highpass=f=80,afftdn=nr=12:nf=-45:tn=1,atempo=1.2`), паузы дольше 0,3 с вырезаны до 0,2 с (по `silencedetect=n=-42dB:d=0.3` на исходнике). Ролик 42 с. Шрифты во вставках меньше (список 44, «заметнее» 92), финал «вот и всё» по центру с сердечком (`FinalWord`). Файлы: `keep-v3.json`, `words-v3.json`, `memes-v3.json`, `inserts-v3.json`, `dark-captions-v3.txt`; хук до 5,48 с.

v4 (11.12.2026): границы вставок и мемов выставлены по реальным стыкам в готовом рендере (бежевые экраны 16,17–22,1, 25,3–26,47, 41,63–конец): расчёт по исходнику давал ~0,3 с раньше. Мем «какие ко мне вопросы» держится до конца кадра с машиной и гаснет уже на бежевом; «вот и всё» появляется только на финальном бежевом экране.

v5 (11.12.2026): мем «О нет» начинается на «когда всё действительно получится» (10,15 с), а не на «другое». Все мемы заканчиваются вместе с кадром без затухания (`"cut": true` в memes-v3.json → MemeCard без fade-out, размытие камеры снимается в тот же кадр): 12,27 / 25,3 / 31,67 / 41,63. «и самое интересное» — крупно по центру, как финал, без сердечка (`FinalWord heart=false`).
