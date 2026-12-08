// Единственный источник цвета, размера и формы для сцен.
//
// Правило простое: в сцене нет ни одного числа и ни одного цвета «на глаз».
// Всё берётся отсюда. Так кадры одного ролика выглядят одной работой, а не
// набором случайных прямоугольников, и правка вкуса делается в одном файле.
//
// Цветовая политика — три уровня, больше нет:
//   1. Подложка и поверхности — нейтральные, почти без насыщенности.
//   2. Текст — три ступени контраста: главное, пояснение, служебное.
//   3. Акцент — ОДИН на ролик, и только на том объекте, о котором идёт речь
//      прямо сейчас. Как только акцентных пятен два, кадр перестаёт вести взгляд.
// Красный и зелёный — не украшение: только «нельзя» и «получилось».

// Палитра бренда автора — BRAND.md: тёплый коричневый #40372F, тауп #796858,
// золотистый беж #C0A17B, кремовый #E7DCC9, зелёный #65705B, винный #7D1F32.
export const dark = {
  ground: "#1c1814",
  surface: "rgba(231,220,201,.055)",
  surfaceSolid: "#2a241f",
  line: "rgba(231,220,201,.1)",
  lineStrong: "rgba(231,220,201,.18)",
  grid: "rgba(192,161,123,.07)",
  text: "#f3ece1",
  textSoft: "rgba(243,236,225,.58)",
  textMuted: "rgba(243,236,225,.34)",
} as const;

export const light = {
  ground: "#E7DCC9",
  surface: "rgba(64,55,47,.05)",
  surfaceSolid: "#f3ece1",
  line: "rgba(64,55,47,.12)",
  lineStrong: "rgba(64,55,47,.2)",
  grid: "rgba(121,104,88,.12)",
  text: "#40372F",
  textSoft: "rgba(64,55,47,.66)",
  textMuted: "rgba(64,55,47,.42)",
} as const;

/** Акцент один на ролик. Остальные — только по смыслу, не для красоты. */
export const accent = "#C0A17B";
/** Винный — редкий сильный акцент бренда, не чаще раза за ролик. */
export const accentStrong = "#7D1F32";
/** Текст и значки на заливке акцентом: белый на золотистом бежевом не читается. */
export const onAccent = "#40372F";
export const positive = "#35c66b";
export const negative = "#ff4d6d";

export const palette = (isLight = false) => (isLight ? light : dark);

/** Шаг сетки: отступы и размеры берутся отсюда, промежуточных значений нет. */
export const step = [4, 8, 12, 16, 24, 32, 48, 64, 96, 128] as const;

export const radius = { small: 14, card: 24, panel: 32, round: 999 } as const;

/** Толщина обводки иконок на сетке 24 px — одна на весь проект. */
export const stroke = 1.75;

export const type = {
  caption: { fontSize: 26, fontWeight: 500, letterSpacing: "0.01em" },
  label: { fontSize: 34, fontWeight: 500, letterSpacing: "-0.005em" },
  title: { fontSize: 46, fontWeight: 600, letterSpacing: "-0.015em" },
  headline: { fontSize: 64, fontWeight: 600, letterSpacing: "-0.02em" },
} as const;

/** Две ступени глубины: поверхность и то, что над ней. Третьей нет. */
export const shadow = {
  flat: "inset 0 1px 0 rgba(255,255,255,.07)",
  raised: "inset 0 1px 0 rgba(255,255,255,.09), 0 24px 60px rgba(0,0,0,.5)",
} as const;

export const card = (isLight = false, raised = false) => {
  const c = palette(isLight);
  return {
    background: c.surface,
    border: `1px solid ${c.line}`,
    borderRadius: radius.card,
    boxShadow: raised ? shadow.raised : shadow.flat,
  } as const;
};
