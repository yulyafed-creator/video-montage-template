import { AstroReel } from "./AstroReel";

// Витрина стиля «Астро» без чужого материала: заглушка вместо лица,
// нейтральный текст. Показывает толчок крупности, орбиту вокруг головы,
// кинетический титр и три вида вставок: орбита, список, заявление.

export const AstroDemo = () => (
  <AstroReel
    seconds={12}
    video=""
    videoEnd={12}
    voice=""
    framing={{ far: { zoom: 1.05, focus: [540, 860] }, mid: { zoom: 1.16, focus: [540, 800] } }}
    cuts={[
      { at: 0, face: "far" },
      { at: 0.01, orbit: true },
      { at: 1.5, face: "mid" },
      { at: 3, insert: "orbit" },
      { at: 6, insert: "list" },
      { at: 9, insert: "stmt" },
    ]}
    captions={[
      { from: 0, to: 1.5, kind: "small", label: "короткая фраза строкой" },
      { from: 1.5, to: 3, kind: "big", label: "подпись", big: "главное", script: "акцент", scriptAt: 2.1 },
    ]}
    inserts={{
      orbit: { kind: "orbit", label: "сферы", items: [{ text: "первое", at: 3.3 }, { text: "второе", at: 3.7 }, { text: "третье", at: 4.1 }, { text: "четвёртое", at: 4.5 }], title: { text: "итог", at: 5 } },
      list: { kind: "list", label: "подпись карточки", title: { text: "заголовок", at: 6.3 }, script: { text: "рукописный акцент", at: 6.8 }, items: [{ text: "пункт один", at: 7.2 }, { text: "пункт два", at: 7.6 }, { text: "пункт три", at: 8 }] },
      stmt: { kind: "statement", words: [{ text: "подпись", at: 9, style: "label" }, { text: "слово", at: 9.3, style: "script" }, { text: "главное", at: 10, style: "big" }] },
    }}
  />
);
