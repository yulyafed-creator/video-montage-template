// Отрисовывает отдельные кадры композиции в PNG — для проверки раскладки
// без полного рендера. Сборка делается один раз на все кадры.
//
//   node scripts/render-frames.cjs <композиция> <папка> <кадр> [кадр ...]
//
// Обычно его зовёт scripts/check-frames.py, а не человек.
const path = require("node:path");
const fs = require("node:fs");
const { bundle } = require("@remotion/bundler");
const { selectComposition, renderStill } = require("@remotion/renderer");

const [id, outDir, ...frames] = process.argv.slice(2);
if (!id || !outDir || !frames.length) {
  console.error("usage: render-frames.cjs <composition> <outDir> <frame...>");
  process.exit(2);
}

(async () => {
  const root = path.resolve(__dirname, "..");
  const serveUrl = await bundle({ entryPoint: path.join(root, "src/index.ts"), publicDir: path.join(root, "public") });
  // Направляющие в рендер не попадают сами (isRendering), поэтому showGuides не трогаем.
  // RENDER_PROPS — JSON входных пропсов (например {"textOnly":true} для проверки титров).
  const inputProps = process.env.RENDER_PROPS ? JSON.parse(process.env.RENDER_PROPS) : {};
  // REMOTION_BROWSER_EXECUTABLE — свой Chrome/Chromium, если скачать штатный нельзя (облако, офлайн).
  const browserExecutable = process.env.REMOTION_BROWSER_EXECUTABLE || null;
  const composition = await selectComposition({ serveUrl, id, inputProps, browserExecutable });
  fs.mkdirSync(outDir, { recursive: true });
  for (const f of frames.map(Number)) {
    const frame = Math.max(0, Math.min(composition.durationInFrames - 1, f));
    const output = path.join(outDir, `frame-${String(frame).padStart(5, "0")}.png`);
    await renderStill({ serveUrl, composition, frame, output, inputProps, browserExecutable });
    console.log(output);
  }
  // Сборка — копия всего public во временной папке (с проектами это гигабайты).
  // Не удалять её — значит за несколько проверок забить диск.
  fs.rmSync(serveUrl, { recursive: true, force: true });
})().catch((e) => {
  console.error(e.message || e);
  process.exit(1);
});
