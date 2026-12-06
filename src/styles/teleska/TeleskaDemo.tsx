import { TeleskaReel } from "./TeleskaReel";

// Витрина стиля «Телеска» без чужого материала: заглушки вместо говорящей
// головы и видео вставки, нейтральный текст. Показывает плавную крупность,
// плашку и крупное слово на одной высоте, вставку с текстом над карточкой и
// перечёркнутое слово.

export const TeleskaDemo = () => (
  <TeleskaReel
    seconds={10}
    video=""
    videoEnd={10}
    voice=""
    framing={{ far: { zoom: 1.05, focus: [540, 900] }, mid: { zoom: 1.14, focus: [540, 860] } }}
    cuts={[
      { at: 0, face: "far" },
      { at: 2.5, face: "mid" },
      { at: 4.5, insert: "card" },
      { at: 7, insert: "cross" },
      { at: 8.4, face: "far" },
    ]}
    captions={[
      { from: 0, to: 1.4, text: "короткая фраза на плашке", kind: "plate" },
      { from: 1.4, to: 2.5, text: "и ещё одна,", kind: "plate" },
      { from: 2.5, to: 4.5, text: "главное слово", kind: "big", size: 74 },
      { from: 4.5, to: 7, text: "текст вставки", kind: "plate", y: 582 },
      { from: 5.1, to: 7, text: "над карточкой", kind: "big", size: 72, y: 660 },
      { from: 8.4, to: 10, text: "и снова лицо", kind: "plate" },
    ]}
    inserts={{
      card: { media: [{ file: "", from: 4.5, to: 7, src: 0, size: [1280, 720] }] },
      cross: { crossedWord: "молчать" },
    }}
  />
);
