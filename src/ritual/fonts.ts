import { staticFile } from "remotion";

// Шрифты стиля «Ритуал» из public/fonts (OFL): Playfair Display, Montserrat, Marck Script.
// Загрузка вызывается из RitualRoot (а не побочным импортом: package.json
// объявляет sideEffects только для CSS, и такой импорт выбрасывается сборкой).
const CYR = "U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116";
const LAT = "U+0000-00FF,U+2000-206F,U+20AC,U+2122";
const faces: [string, string, string, string][] = [
  ["RitualPlay", "playfair-display-cyrillic-400-normal.woff2", "400", CYR],
  ["RitualPlay", "playfair-display-latin-400-normal.woff2", "400", LAT],
  ["RitualSans", "montserrat-cyrillic-400-normal.woff2", "400", CYR],
  ["RitualSans", "montserrat-latin-400-normal.woff2", "400", LAT],
  ["RitualSans", "montserrat-cyrillic-500-normal.woff2", "500", CYR],
  ["RitualSans", "montserrat-latin-500-normal.woff2", "500", LAT],
  ["RitualScript", "marck-script-cyrillic-400-normal.woff2", "400", CYR],
  ["RitualScript", "marck-script-latin-400-normal.woff2", "400", LAT],
];

let loading: Promise<void> | null = null;

export const loadRitualFonts = () => {
  if (typeof document === "undefined") return Promise.resolve();
  loading ??= Promise.all(
    faces.map(async ([family, file, weight, unicodeRange]) => {
      const face = new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, {
        weight,
        unicodeRange,
      });
      document.fonts.add(await face.load());
    }),
  ).then(() => undefined);
  return loading;
};
