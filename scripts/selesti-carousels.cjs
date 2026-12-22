// Светлые «журнальные» карусели Selesti Soul (1080×1350).
// node scripts/selesti-carousels.cjs [id]  ->  docs/selesti-soul/carousels/<id>/NN.jpg
// Фото: public/projects/selesti/catalog (каталожная обработка, scripts/selesti-photo/*).
const fs = require("fs");
const path = require("path");
const { chromium } = require("playwright");

const ROOT = path.resolve(__dirname, "..");
const PH = "file://" + path.join(ROOT, "public/projects/selesti/catalog");
const FONTS = "file://" + path.join(ROOT, "public/fonts");
const OUT = path.join(ROOT, "docs/selesti-soul/carousels");

const C = {
  cream: "#F5F0E9",
  sand: "#E9E1D5",
  ink: "#2B2622",
  mute: "#7A7066",
  gold: "#A88A5A",
};

const css = `
@font-face{font-family:Play;src:url(${FONTS}/playfair-display-cyrillic-400-normal.woff2);unicode-range:U+0400-04FF}
@font-face{font-family:Play;src:url(${FONTS}/playfair-display-latin-400-normal.woff2);unicode-range:U+0000-024F,U+2000-206F}
@font-face{font-family:Sans;font-weight:400;src:url(${FONTS}/montserrat-cyrillic-400-normal.woff2);unicode-range:U+0400-04FF}
@font-face{font-family:Sans;font-weight:400;src:url(${FONTS}/montserrat-latin-400-normal.woff2);unicode-range:U+0000-024F,U+2000-206F}
@font-face{font-family:Sans;font-weight:500;src:url(${FONTS}/montserrat-cyrillic-500-normal.woff2);unicode-range:U+0400-04FF}
@font-face{font-family:Sans;font-weight:500;src:url(${FONTS}/montserrat-latin-500-normal.woff2);unicode-range:U+0000-024F,U+2000-206F}
*{margin:0;padding:0;box-sizing:border-box}
html,body{width:1080px;height:1350px;background:${C.cream};color:${C.ink};overflow:hidden}
.s{position:relative;width:1080px;height:1350px;overflow:hidden}
.ph{position:absolute;inset:0;width:100%;height:100%;object-fit:cover}
.k{font:500 22px/1 Sans;letter-spacing:.28em;text-transform:uppercase;color:${C.gold}}
.t{font:400 84px/1.06 Play;letter-spacing:-.01em}
.t.m{font-size:64px}
.b{font:400 30px/1.5 Sans;color:${C.mute}}
.wm{position:absolute;left:0;right:0;bottom:56px;text-align:center;font:500 18px/1 Sans;letter-spacing:.42em;color:${C.ink};opacity:.55}
.n{position:absolute;right:90px;top:64px;font:500 18px/1 Sans;letter-spacing:.2em;color:${C.ink};opacity:.45}
.cap{position:absolute;left:90px;bottom:120px;font:500 20px/1.4 Sans;letter-spacing:.22em;text-transform:uppercase;color:${C.ink}}
.line{width:64px;height:1px;background:${C.gold};margin:34px 0}
.c{text-align:center}.c .line{margin:34px auto}
`;

const wm = (light) =>
  `<div class="wm" style="${light ? "color:#fff;opacity:.85" : ""}">SELESTI SOUL</div>`;
const num = (i, n, light) =>
  `<div class="n" style="${light ? "color:#fff;opacity:.8" : ""}">${String(i).padStart(2, "0")} / ${String(n).padStart(2, "0")}</div>`;

// Макеты слайдов
const L = {
  // Обложка: каталожное фото, заголовок на чистом верхнем поле фона
  cover: (s) => `
    <img class="ph" src="${PH}/${s.photo}" style="object-position:${s.pos || "50% 70%"};transform:scale(${s.zoom || 1});transform-origin:50% 75%">
    <div class="c" style="position:absolute;left:90px;right:90px;top:150px">
      <div class="k">${s.kicker}</div>
      <div class="t" style="margin-top:30px">${s.title}</div>
      ${s.sub ? `<div class="b" style="margin-top:26px">${s.sub}</div>` : ""}
    </div>`,
  // Полный кадр без текста, маленькая подпись
  photo: (s) => `
    <img class="ph" src="${PH}/${s.photo}" style="object-position:${s.pos || "50% 50%"};transform:scale(${s.zoom || 1});transform-origin:${s.origin || "50% 50%"}">
    ${s.cap ? `<div class="cap" style="${s.chip ? `background:${C.cream};padding:20px 28px 18px;bottom:110px` : ""}">${s.cap}</div>` : ""}`,
  // Текст + фото-вставка
  text: (s) => `
    <div style="position:absolute;left:90px;right:90px;top:170px">
      <div class="k">${s.kicker}</div>
      <div class="t m" style="margin-top:28px">${s.title}</div>
      <div class="line"></div>
      <div class="b">${s.body}</div>
    </div>
    ${
      !s.photo
        ? ""
        : s.focus
          ? // focus: [x, y] — доли кадра; эта точка ставится в центр вставки, zoom — увеличение
            `<div style="position:absolute;left:90px;bottom:130px;width:900px;height:${s.h || 470}px;overflow:hidden">
              <img src="${PH}/${s.photo}" style="position:absolute;width:${900 * (s.zoom || 1)}px;left:${450 - s.focus[0] * 900 * (s.zoom || 1)}px;top:${(s.h || 470) / 2 - s.focus[1] * 1125 * (s.zoom || 1)}px">
            </div>`
          : `<img src="${PH}/${s.photo}" style="position:absolute;left:90px;right:90px;bottom:130px;width:900px;height:${s.h || 470}px;object-fit:cover;object-position:${s.pos || "50% 62%"}">`
    }`,
  // Список «как выбрать / как заказать»
  list: (s) => `
    <div style="position:absolute;left:90px;right:90px;top:170px">
      <div class="k">${s.kicker}</div>
      <div class="t m" style="margin-top:28px">${s.title}</div>
      <div class="line"></div>
      ${s.items
        .map(
          (it, i) => `<div style="display:flex;gap:34px;margin-bottom:46px">
            <div style="font:400 44px/1 Play;color:${C.gold};width:56px">${String(i + 1).padStart(2, "0")}</div>
            <div><div style="font:500 30px/1.3 Sans">${it[0]}</div><div class="b" style="font-size:26px;margin-top:8px">${it[1]}</div></div>
          </div>`,
        )
        .join("")}
    </div>`,
  // Сетка каталога 3×3
  grid: (s) => `
    <div class="c" style="position:absolute;left:60px;right:60px;top:110px">
      <div class="k">${s.kicker}</div>
      <div class="t m" style="margin-top:22px;font-size:56px">${s.title}</div>
    </div>
    <div style="position:absolute;left:60px;right:60px;top:300px;display:grid;grid-template-columns:repeat(3,1fr);gap:18px 18px">
      ${s.items
        .map(
          ([p, name]) => `<div>
            <div style="height:262px;overflow:hidden;background:${C.sand}"><img src="${PH}/${p}" style="width:100%;height:100%;object-fit:cover;object-position:50% 50%"></div>
            <div style="font:500 17px/1 Sans;letter-spacing:.2em;text-transform:uppercase;text-align:center;margin-top:16px;color:${C.ink}">${name}</div>
          </div>`,
        )
        .join("")}
    </div>`,
  // Подарок/запрос: товар на кремовом фоне, заголовок + одна строка снизу
  pick: (s) => `
    <div style="position:absolute;left:0;right:0;top:0;height:1000px;overflow:hidden">
      <img class="ph" src="${PH}/${s.photo}" style="object-position:50% 66%;transform:scale(${s.zoom || 1});transform-origin:50% 66%">
    </div>
    <div class="c" style="position:absolute;left:90px;right:90px;top:1040px">
      <div class="k">${s.kicker}</div>
      <div class="t m" style="margin-top:18px;font-size:58px">${s.title}</div>
      <div class="b" style="margin-top:12px;font-size:26px">${s.body}</div>
    </div>`,
  // Финал
  cta: (s) => `
    ${s.photo ? `<img class="ph" src="${PH}/${s.photo}" style="object-position:${s.pos || "50% 70%"}">` : ""}
    <div class="c" style="position:absolute;left:90px;right:90px;top:${s.top || 380}px">
      <div class="k">${s.kicker}</div>
      <div class="t m" style="margin-top:28px">${s.title}</div>
      <div class="line"></div>
      <div class="b">${s.body}</div>
      ${s.button ? `<div style="display:inline-block;margin-top:56px;padding:26px 54px;border:1px solid ${C.ink};font:500 22px/1 Sans;letter-spacing:.3em;text-transform:uppercase">${s.button}</div>` : ""}
    </div>`,
};

const carousels = require(path.join(ROOT, "docs/selesti-soul/carousels/carousels.json"));

(async () => {
  const only = process.argv[2];
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1080, height: 1350 } });
  for (const car of carousels) {
    if (only && car.id !== only) continue;
    const dir = path.join(OUT, car.id);
    fs.mkdirSync(dir, { recursive: true });
    for (const [i, s] of car.slides.entries()) {
      const n = car.slides.length;
      const html = `<!doctype html><meta charset="utf-8"><style>${css}</style>
        <div class="s" style="background:${s.bg || C.cream}">${L[s.layout](s)}${n > 1 ? num(i + 1, n, s.light) : ""}${s.layout === "grid" || s.chip ? "" : wm(s.light)}</div>`;
      const tmp = path.join(dir, "_slide.html");
      fs.writeFileSync(tmp, html);
      await page.goto("file://" + tmp, { waitUntil: "load" });
      await page.evaluate(() => document.fonts.ready);
      await page.screenshot({
        path: path.join(dir, String(i + 1).padStart(2, "0") + ".jpg"),
        type: "jpeg",
        quality: 92,
      });
    }
    fs.rmSync(path.join(dir, "_slide.html"), { force: true });
    console.log(car.id, car.slides.length);
  }
  await browser.close();
})();
