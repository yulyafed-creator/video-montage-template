# «Если вам кажется, что вас не любят» (IMG_3740), рисованный стиль

Исходник прислан в чат 23.12.2026 (`incoming/src/IMG_3740.mp4`, 0:59, в git не попадает).

Вырезано: первая попытка «давайте я немножечко верну это всё в реальность» (оставлена вторая), «э-э» после «пока», незаконченное «пока вы сами не поймёте, что вы...», мычание перед «красивая» и «умная», паузы.

Рисунков четыре (`plan.py` -> `plan.json`), три из них за автором: сердце с трещиной, корона из-за головы, контур зеркала за спиной, линия из-за головы, которая рисует мир. Лицо высветлено умеренно.

    bash reels/zerkalo/prepare.sh && bash reels/zerkalo/build.sh
    bash scripts/render-reel.sh <композиция> out/zerkalo-base.mp4
    # base.mp4 и edit-map.json - в public/projects/Zerkalo, вырезка автора - scripts/cut-person.py в me/
    .venv/bin/python scripts/cut-person.py out/zerkalo-base.mp4 public/projects/Zerkalo/me --frames 393-450 --cuts 447   # и 528-591 (584), 730-807 (761)
    bash scripts/render-reel.sh Zerkalo out/zerkalo-v1.mp4

Композиция Zerkalo - `src/styles/author/DoodleReel.tsx` с `plan.json`, зарегистрирована в `src/local/Local.tsx`.

v2 (23.12.2026), по образцу «Квантовых скачков» v4: 11 сценок в `src/styles/author/ZerkaloReel.tsx` - ромашка теряет лепестки, квадрат не лезет в круглое отверстие, весы перекашивает и выравнивает, алмаз из булыжника, корона за головой, зеркало возвращает сердце и молнию, человечек пинает Землю, луч проектора из-за головы, стопка монет, мозг со штангой, ромашка расцветает. Яркость чуть мягче, чем у образца.

    bash reels/zerkalo/prepare-v2.sh
    bash reels/zerkalo/build-v2.sh
    BITRATE=14M bash scripts/render-reel.sh <композиция> out/zerkalo-base2.mp4
    # base.mp4 и edit-map.json - в public/projects/Zerkalo2; вырезка: 382-483 (--cuts 447,469), 731-836 (--cuts 761,814)
    BITRATE=9M bash scripts/render-reel.sh Zerkalo2 out/zerkalo-v2.mp4 2
    # звук взять из out/zerkalo-base2.mp4 (-c copy): второй проход сдвигает его на 0,04 с

v3 (23.12.2026): мемы и рисованные сценки вместе. Мемов три, все новые (`memes.json`): «карты говорят, что ты умничка» (офигительная, классная), колесо «кого бы обвинить» (пенять на окружающий мир), «не хотите к психологу - ваши дети сходят» (заниматься своей головой). Пока на экране мем, рисунков нет; между мемами 9 сценок (`ZerkaloReel`, `memes`). Непрозрачность 50%. Сборка: `build-v3.sh` (основа с мемами), вырезка 447-514 (--cuts 469,486) и 731-836 (--cuts 761,814), затем композиция Zerkalo3.
