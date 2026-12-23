"""План рисунков: python3 reels/zerkalo/plan.py -> plan.json. Время - секунды готового ролика.
Принцип автора (23.12.2026): одно тихое действие в один момент, четыре на весь ролик, между ними чистый кадр.
back - рисунок за автором (нужна вырезка cut-person.py на эти кадры), front - спереди."""
import json
def it(d, x, y, s, at, dur, **k): return dict(d=d, x=x, y=y, s=s, at=at, dur=dur, **k)
P = []
def scene(start, end, back=(), front=()):
    fix = lambda xs: [{**i, "at": round(i["at"] - start, 3)} for i in xs]
    P.append({"start": start, "end": end, **({"back": fix(back)} if back else {}), **({"front": fix(front)} if front else {})})
# «вас не любят, вас не ценят» - сердце, по нему идёт трещина
scene(.95, 2.6, front=[it("heart", 95, 330, .85, 1.0, .4), it("crack", 95, 330, .85, 1.7, .22)])
# «классная, прекрасная, достойная» - корона из-за головы
scene(13.1, 15.0, back=[it("crown", 450, 250, 1.75, 13.15, .6, w=7)])
# «мир будет вам зеркалить» - контур зеркала за спиной
scene(17.6, 19.7, back=[it("mirror", 160, 250, 4.5, 17.65, .8, w=7)])
# «мир - это проекция ваших бессознательных конструкций»: линия выходит из-за головы и рисует мир
scene(24.35, 26.9, back=[it("project", 0, 0, 1, 24.4, .95)])
json.dump(P, open("reels/zerkalo/plan.json", "w"), ensure_ascii=False, indent=1)
print(len(P), "сцены; с рисунком", round(sum(x["end"] - x["start"] for x in P), 1), "с из 36,4")
