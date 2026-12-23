"""v2: одна точка, пять действий. python3 reels/kvantovye/story.py -> inserts-v2.json
Время - секунды готового ролика, взято по словам."""
import json
p = lambda x, y: dict(x=x, y=y)
story = dict(
    jumps=[
        # «квантовые скачки» - маленький прыжок
        dict(show=.06, go=.42, land=.92, hide=1.1, a=p(105, 480), b=p(220, 480), h=95, r=13, tail=5),
        # «те самые пресловутые квантовые скачки» - та же точка, высокий прыжок над головой
        dict(show=55.08, go=55.98, land=56.76, hide=56.87, a=p(110, 740), b=p(955, 610), h=415, r=15, tail=8)],
    # «бьёте в одну точку»
    hits=[dict(show=12.1, hits=[12.55, 12.9, 13.16, 13.42], hide=13.75, at=p(215, 480))],
    # «как снежный ком накапливается ваш потенциал... выстреливает»
    snow=[dict(show=20.45, roll=20.7, stop=23.55, launch=23.95, a=p(82, 420), b=p(222, 535), r0=11, r1=44)],
    # «случайные, в кавычках, связи»
    links=[dict(first=34.78, second=35.32, join=35.72, hide=36.15, a=p(100, 470), b=p(245, 385), r=11)])
json.dump([dict(start=0, end=57.0667, component="DotStory", props=story, hideCaptions=False)], open("reels/kvantovye/inserts-v2.json", "w"), ensure_ascii=False, indent=1)
