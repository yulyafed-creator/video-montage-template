# Рилс «Скучаешь по человеку»

Исходники монтажа: сцены, их расстановка и исправленный текст. Видео автора
(`IMG_2993.mov`, 45 с, iPhone, HEVC 4K) в репозиторий не кладётся.

| Файл | Что это |
|---|---|
| `scenes/*.tsx` | 4 сцены и общие детали (`kit.tsx`), холст 944×465 (40/60) и 944×1000 (на весь экран) |
| `scenes.json` | Где стоят сцены на смонтированной шкале, `canvas` / `fullCanvas` |
| `words-corrected.json` | Пословные тайминги с исправлениями распознавания (джой → человеку, выражаете → вы рожаете, лишние «Аккуратно» убраны) |

## Пересобрать

```bash
# 1. Сцены — обратно в личную папку (она не в git)
mkdir -p src/local/scenes && cp reels/skuchaesh/scenes/*.tsx src/local/scenes/

# 2. HEVC с айфона Remotion читает с ошибкой на последнем фрагменте —
#    монтаж собирается из копии в H.264 (то же 4K, тот же звук)
ffmpeg -i IMG_2993.mov -map 0:v:0 -map 0:a:0 -c:v libx264 -preset medium -crf 17 \
  -pix_fmt yuv420p -c:a copy -movflags +faststart IMG_2993-h264.mp4

# 3. Две версии: 40/60 и на весь экран, обе с киношным видом
python scripts/import-video.py IMG_2993-h264.mp4 --transcript reels/skuchaesh/words-corrected.json \
  --scenes reels/skuchaesh/scenes.json --cinematic
python scripts/import-video.py IMG_2993-h264.mp4 --transcript reels/skuchaesh/words-corrected.json \
  --scenes reels/skuchaesh/scenes.json --cinematic --fullscreen

# 4. Третья версия — без иллюстраций: лицо, хук-вопрос на 5 с, субтитры
python scripts/import-video.py IMG_2993-h264.mp4 --transcript reels/skuchaesh/words-corrected.json \
  --cinematic --hook "скучаешь по человеку, / с которым тебе было плохо?" --hook-until 5.3

# 5. Пятая версия — как ролики автора на ~200 просмотров: печать по буквам,
#    акценты («ты / СКУЧАЕШЬ», «выбирать / СЕБЯ») из words-author.json,
#    хук только на первой фразе, естественный цвет
python scripts/import-video.py IMG_2993-h264.mp4 --transcript reels/skuchaesh/words-author.json \
  --hook "скучать по человеку, / с кем было плохо.. / нормально ли?" --hook-until 3.4
```

Остальное — громкость −16 LUFS, субтитры строчными на бежевой подложке, 40/60 —
берётся из `editing-profile.json`.

## Открыто

- Звук на 28–29 с смонтированной шкалы (между «да?» и «И это») оставлен: не
  распознан, похоже на «э-э» или вздох. Убрать — через `--keep` после прослушивания.

## Итоги пробных публикаций

- 40/60 с иллюстрациями — 141 просмотр; на весь экран — 133 (среднее время 12 с
  из 41, пропуски 40 %). Версии автора с вопросом в первом кадре — 216–217.
  Вывод: эмодзи-иллюстрации не зашли; следующая проба — лицо + хук (п. 4).
