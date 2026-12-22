import React from "react";
import {
  LScene,
  LightFlash,
  LightReel,
  Media,
  P,
  lightFlashFrames,
  sceneFrames,
} from "./LightKit";

// Светлые рилс Selesti Soul, 23.12.2026 – 05.01.2027 (утро, 10:30).
// Фото — каталожная обработка (scripts/selesti-photo), видео — съёмка бренда с диска.
// Факты о камнях — общеизвестные; свойства подаются как «в традиции».

const C = (n: string): Media => ({ src: `${P}/catalog/cat_${n}.jpg` });
const M = (n: string): Media => ({ src: `${P}/catalog/m_${n}.jpg` });
const V = (n: string, start = 0): Media => ({
  src: `${P}/video/v${n}.mp4`,
  video: true,
  start,
});
const detail = (n: string, pos: string): Media => ({
  src: `${P}/catalog/cat_${n}.jpg`,
  zoom: [1.4, 1.5],
  pos,
});

type Stone = {
  name: string;
  hook: string;
  photos: [string, string, string];
  dzi: string; // где бусина дзи на втором фото (для крупного плана)
  chip: string;
  factKicker: string;
  factTitle: string;
  factBody: string;
  trad: string;
  ask: string;
  word: string;
  kicker?: string;
};

const stoneScenes = (s: Stone): LScene[] => [
  {
    kind: "split",
    frames: 90,
    media: { ...C(s.photos[0]), zoom: [1.0, 1.06] },
    kicker: s.kicker ?? "Камень дня",
    title: s.name,
    body: s.hook,
    size: 84,
    h: 1180,
  },
  { kind: "full", frames: 75, media: detail(s.photos[1], s.dzi), chip: s.chip },
  {
    kind: "split",
    frames: 120,
    media: C(s.photos[2]),
    kicker: s.factKicker,
    title: s.factTitle,
    body: s.factBody,
    size: 64,
    h: 1180,
  },
  {
    kind: "split",
    frames: 75,
    media: { ...C(s.photos[1]), zoom: [1.05, 1.0] },
    kicker: "В традиции",
    title: s.trad,
    size: 68,
    h: 1180,
  },
  {
    kind: "end",
    frames: 105,
    media: C(s.photos[0]),
    title: s.ask,
    word: s.word,
    h: 1180,
  },
];

const stones: Record<string, Stone> = {
  tiger: {
    name: "Тигровый глаз",
    hook: "золотисто-медовый камень с живым отливом",
    photos: ["8187", "8185", "8187"],
    dzi: "40% 60%",
    chip: "полоса света бежит, когда камень поворачивается",
    factKicker: "Почему он «светится»",
    factTitle: "Волокна внутри кварца",
    factBody: "свет отражается от тончайших волокон — так появляется «кошачий» отлив",
    trad: "Уверенность и защита",
    ask: "Хочешь браслет с тигровым глазом?",
    word: "ТИГР",
  },
  amethyst: {
    name: "Аметист",
    hook: "фиолетовый кварц — от сиреневого до глубокого сливового",
    photos: ["8326", "8325", "8327"],
    dzi: "38% 60%",
    chip: "у каждой бусины свой оттенок",
    factKicker: "Имя с историей",
    factTitle: "«Не опьянённый»",
    factBody: "так переводится его греческое имя: верили, что камень хранит ясность ума",
    trad: "Спокойствие и ясность",
    ask: "Хочешь браслет с аметистом?",
    word: "АМЕТИСТ",
  },
  malachite: {
    name: "Малахит",
    hook: "зелёный камень с узором из колец и волн",
    photos: ["8204", "8205", "8203"],
    dzi: "40% 62%",
    chip: "узор не повторяется ни на одной бусине",
    factKicker: "Интересно",
    factTitle: "Целый зал из малахита",
    factBody: "в Зимнем дворце есть Малахитовая гостиная: колонны и вазы облицованы уральским малахитом",
    trad: "Гармония и защита",
    ask: "Хочешь браслет с малахитом?",
    word: "МАЛАХИТ",
  },
  onyx: {
    name: "Оникс",
    kicker: "Камень первого дня года",
    hook: "глубокий чёрный блеск и бусина дзи «глаз»",
    photos: ["8191", "8190", "8192"],
    dzi: "38% 58%",
    chip: "гладкий, как зеркальная гладь",
    factKicker: "Имя с историей",
    factTitle: "«Ноготь» по-гречески",
    factBody: "по легенде, это ноготки Афродиты, которые боги превратили в камень",
    trad: "Опора и сосредоточенность",
    ask: "Хочешь браслет с ониксом?",
    word: "ОНИКС",
  },
  lapis: {
    name: "Лазурит",
    hook: "синий, как ночное небо",
    photos: ["8601", "8603", "8600"],
    dzi: "38% 62%",
    chip: "глубокий синий и светлые прожилки",
    factKicker: "Интересно",
    factTitle: "Краска художников",
    factBody: "из лазурита делали ультрамарин — самую дорогую синюю краску эпохи Возрождения",
    trad: "Ясность и правда",
    ask: "Хочешь браслет с лазуритом?",
    word: "ЛАЗУРИТ",
  },
  apatite: {
    name: "Апатит",
    hook: "сине-зелёный, как глубокая вода",
    photos: ["8210", "8211", "8209"],
    dzi: "40% 60%",
    chip: "цвет меняется от бирюзы до морской глубины",
    factKicker: "Имя с секретом",
    factTitle: "«Обманщик»",
    factBody: "имя — от греческого «обманывать»: апатит долго путали с другими минералами",
    trad: "Энергия новых идей",
    ask: "Хочешь браслет с апатитом?",
    word: "АПАТИТ",
  },
};

// --- Ролики-процессы -------------------------------------------------------

const fullMoon: LScene[] = [
  {
    kind: "split",
    frames: 90,
    media: V("8656", 1),
    kicker: "Полнолуние · 24 декабря",
    title: "Ритуал для вашего браслета",
    size: 70,
  },
  {
    kind: "full",
    frames: 90,
    media: V("8655", 0),
    chip: "в традиции полная луна — время очищения",
  },
  {
    kind: "steps",
    frames: 240,
    media: { ...M("8678"), zoom: [1.0, 1.08] },
    kicker: "Как провести",
    title: "Вечером 24-го",
    steps: [
      "Снимите браслет и подержите его в ладонях минуту",
      "Положите на подоконник, где виден лунный свет",
      "Утром наденьте и загадайте одно намерение",
    ],
  },
  {
    kind: "end",
    frames: 105,
    media: V("8656", 5),
    title: "А вы заряжаете свои камни?",
    body: "Расскажите в комментариях",
  },
];

const kits: LScene[] = [
  {
    kind: "split",
    frames: 90,
    media: V("8630", 0),
    kicker: "Набор для сборки",
    title: "Соберите браслет своими руками",
    size: 70,
  },
  { kind: "full", frames: 75, media: V("8631", 4), chip: "камни и бусина дзи" },
  { kind: "full", frames: 75, media: V("8632", 3), chip: "фурнитура и нить" },
  {
    kind: "full",
    frames: 75,
    media: V("8642", 6),
    chip: "всё — в фирменном мешочке",
  },
  {
    kind: "end",
    frames: 105,
    media: V("8629", 0),
    title: "Набор или готовый браслет?",
    word: "НАБОР",
  },
];

const layers: LScene[] = [
  {
    kind: "split",
    frames: 90,
    media: V("8790", 0),
    kicker: "Стиль",
    title: "Как носить браслеты слоями",
    size: 70,
  },
  { kind: "full", frames: 75, media: V("8790", 3), chip: "2–3 браслета в одной гамме" },
  { kind: "full", frames: 75, media: V("8655", 1), chip: "тёмные камни на светлом рукаве" },
  {
    kind: "full",
    frames: 75,
    media: { ...M("8661"), zoom: [1.0, 1.08] },
    chip: "разные фактуры — один характер",
  },
  {
    kind: "end",
    frames: 105,
    media: M("8786"),
    title: "Какое сочетание ваше?",
    body: "Напишите в комментариях — подберём под ваш запрос",
  },
];

const unboxing: LScene[] = [
  {
    kind: "split",
    frames: 90,
    media: V("8801", 1),
    kicker: "За кадром",
    title: "Как мы собираем ваш заказ",
    size: 70,
  },
  { kind: "full", frames: 90, media: V("8801", 6), chip: "каждая бусина — на своём месте" },
  { kind: "full", frames: 90, media: V("8801", 12), chip: "и в фирменный мешочек" },
  {
    kind: "end",
    frames: 105,
    media: V("8801", 16),
    title: "Уже ждёте свой браслет?",
    body: "Покажите его в комментариях — нам очень приятно",
  },
];

// --- «Останови видео» -------------------------------------------------------

export const dayMessages3 = [
  "Сегодня можно никуда не спешить.",
  "Ответ, который вы ищете, уже рядом.",
  "Ваша доброта вернётся с неожиданной стороны.",
  "Сделайте паузу — и решение придёт само.",
  "Порадуйте себя чем-то маленьким.",
  "Вы сильнее, чем думаете.",
  "Сегодня хороший день для честного разговора.",
  "Отпустите то, что давно тянет назад.",
  "Новое начинается с одного «да».",
  "Доверьтесь своему темпу.",
  "Кто-то сегодня думает о вас с теплом.",
  "Тишина — тоже ответ. Прислушайтесь.",
  "Ваши мечты не слишком большие.",
  "Скажите спасибо телу — оно много для вас делает.",
  "Сегодня легко начать то, что откладывали.",
  "Всё складывается вовремя.",
];

export const weekMessages2 = [
  "Неделя подведения итогов: что вы забираете в новый год?",
  "Неделя тепла: больше времени с близкими.",
  "Неделя отдыха: можно ничего не успевать.",
  "Неделя мечты: запишите три желания.",
  "Неделя прощания со старым: разберите один ящик.",
  "Неделя благодарности: скажите спасибо пяти людям.",
  "Неделя чудес: замечайте совпадения.",
  "Неделя заботы о себе: сон, вода, тишина.",
  "Неделя подарков: дарить приятно не меньше, чем получать.",
  "Неделя честности с собой.",
  "Неделя мягкости: никаких жёстких планов.",
  "Неделя света: зажигайте свечи вечерами.",
  "Неделя прощения: отпустите одну обиду.",
  "Неделя намерений: одно главное на год.",
  "Неделя радости без повода.",
  "Неделя новых маршрутов: прогуляйтесь там, где не были.",
];

export const wishes2027 = [
  "2027 — год, когда всё ваше вас найдёт.",
  "Год спокойствия и уверенных шагов.",
  "Год любви — к себе и к близким.",
  "Год денег, которые приходят легко.",
  "Год здоровья и сил.",
  "Год путешествий и новых мест.",
  "Год смелых решений.",
  "Год, когда мечта станет планом.",
  "Год тёплого дома.",
  "Год новых друзей.",
  "Год, когда вы выберете себя.",
  "Год приятных сюрпризов.",
  "Год гармонии и тишины внутри.",
  "Год, в котором вы расцветёте.",
  "Год исполненных желаний.",
  "Год света после долгой ночи.",
];

export const weekMessages3 = [
  "Неделя мягкого старта: шаг за шагом.",
  "Неделя порядка: начните с малого.",
  "Неделя тела: прогулки каждый день.",
  "Неделя тишины: меньше новостей, больше себя.",
  "Неделя новых привычек: выберите одну.",
  "Неделя встреч: позовите того, по кому скучаете.",
  "Неделя вдохновения: книга, фильм, музей.",
  "Неделя планов: запишите цели на зиму.",
  "Неделя благодарности за то, что уже есть.",
  "Неделя смелости: попросите о том, что нужно.",
  "Неделя уюта: свечи, плед, чай.",
  "Неделя денег: наведите порядок в тратах.",
  "Неделя интуиции: доверьтесь первому ощущению.",
  "Неделя заботы о доме.",
  "Неделя творчества: сделайте что-то руками.",
  "Неделя лёгкости: меньше «надо», больше «хочу».",
];

// --- Композиции -------------------------------------------------------------

type R = { id: string; frames: number; component: React.FC<{ textOnly?: boolean }> };

const reel =
  (scenes: LScene[], music: string, musicStart: number) =>
  ({ textOnly = false }: { textOnly?: boolean }) => (
    <LightReel textOnly={textOnly} scenes={scenes} music={music} musicStart={musicStart} />
  );

const flash =
  (
    kicker: string,
    title: string,
    messages: string[],
    media: Media,
    outro: string,
    music: string,
    musicStart: number,
  ) =>
  ({ textOnly = false }: { textOnly?: boolean }) => (
    <LightFlash
      textOnly={textOnly}
      kicker={kicker}
      title={title}
      messages={messages}
      media={media}
      outro={outro}
      outroBody="Напишите номер в комментариях"
      music={music}
      musicStart={musicStart}
    />
  );

const S = (k: string) => stoneScenes(stones[k]);
const F = (m: string[]) => lightFlashFrames(m.length);

export const lightReels: R[] = [
  { id: "Selesti-L01-TigerEye", frames: sceneFrames(S("tiger")), component: reel(S("tiger"), "valley-sunset.mp3", 10) },
  { id: "Selesti-L02-FullMoon", frames: sceneFrames(fullMoon), component: reel(fullMoon, "relaxation-05.mp3", 20) },
  {
    id: "Selesti-L03-MessageOfDay",
    frames: F(dayMessages3),
    component: flash("Послание дня", "Останови видео — это твоё послание", dayMessages3, V("8631", 2), "Какое выпало вам?", "yoga-song.mp3", 10),
  },
  { id: "Selesti-L04-Amethyst", frames: sceneFrames(S("amethyst")), component: reel(S("amethyst"), "just-chill.mp3", 30) },
  { id: "Selesti-L05-Kits", frames: sceneFrames(kits), component: reel(kits, "valley-sunset.mp3", 60) },
  {
    id: "Selesti-L06-MessageOfWeek",
    frames: F(weekMessages2),
    component: flash("Послание недели", "Останови видео — твоя неделя", weekMessages2, V("8642", 2), "Какая неделя у вас?", "relaxation-05.mp3", 70),
  },
  { id: "Selesti-L07-Malachite", frames: sceneFrames(S("malachite")), component: reel(S("malachite"), "yoga-song.mp3", 60) },
  { id: "Selesti-L08-Layers", frames: sceneFrames(layers), component: reel(layers, "just-chill.mp3", 60) },
  {
    id: "Selesti-L09-Wish2027",
    frames: F(wishes2027),
    component: flash("31 декабря", "Останови видео — твоё пожелание на 2027", wishes2027, V("8631", 14), "Какое выпало вам?", "valley-sunset.mp3", 90),
  },
  { id: "Selesti-L10-Onyx", frames: sceneFrames(S("onyx")), component: reel(S("onyx"), "relaxation-05.mp3", 100) },
  { id: "Selesti-L11-Lapis", frames: sceneFrames(S("lapis")), component: reel(S("lapis"), "yoga-song.mp3", 40) },
  { id: "Selesti-L12-Packing", frames: sceneFrames(unboxing), component: reel(unboxing, "just-chill.mp3", 90) },
  {
    id: "Selesti-L13-MessageOfWeek2",
    frames: F(weekMessages3),
    component: flash("Послание недели", "Останови видео — твоя неделя", weekMessages3, V("8632", 2), "Какая неделя у вас?", "yoga-song.mp3", 75),
  },
  { id: "Selesti-L14-Apatite", frames: sceneFrames(S("apatite")), component: reel(S("apatite"), "valley-sunset.mp3", 120) },
];
