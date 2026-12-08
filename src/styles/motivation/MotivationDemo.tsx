import { MotivationReel, MotivationShot, MotivationTitle } from "./MotivationReel";

// Витрина стиля «Мотивация» без чужого материала: вместо съёмки — заглушки с
// подписью крупности, текст нейтральный. Показывает чередование планов,
// пословное появление титра, бежевое выделение и вставку «стоп-кадр + вопрос».

const Placeholder = ({ label, tone }: { label: string; tone: string }) => (
  <div
    style={{
      width: 1080,
      height: 1920,
      background: `radial-gradient(ellipse at 50% 35%, ${tone}, #0b0d0c 75%)`,
      display: "flex",
      alignItems: "flex-end",
      justifyContent: "center",
      paddingBottom: 360,
      boxSizing: "border-box",
      color: "rgba(255,255,255,.35)",
      fontFamily: "Inter",
      fontSize: 34,
    }}
  >
    {label}
  </div>
);

const SHOTS: MotivationShot[] = [
  { at: 0, clip: "общий", from: 0, placeholder: <Placeholder label="общий план: пейзаж" tone="#4b5a55" /> },
  { at: 2, clip: "крупный", from: 0, placeholder: <Placeholder label="крупный план: руки, волосы, деталь" tone="#6b5a4a" /> },
  { at: 4, clip: "проход", from: 0, placeholder: <Placeholder label="проход: человек в кадре" tone="#3f4f5c" /> },
  { at: 6, clip: "общий", from: 0, placeholder: <Placeholder label="общий план: туман, лес" tone="#525a4b" /> },
];

/** Слова идут с шагом 0,3 с, как если бы их произносили; *слова* — выделение плашкой, как в titles.txt. */
const title = (start: number, end: number, lines: string[], kind?: "question" | "freeze"): MotivationTitle => {
  let t = start + 0.1;
  let marking = false;
  return {
    start,
    end,
    question: kind === "question",
    freeze: kind === "freeze",
    lines: lines.map((line) =>
      line.split(" ").map((raw) => {
        const opens = raw.startsWith("*");
        const m = marking || opens;
        marking = m && !raw.slice(1).includes("*");
        return { w: raw.replace(/\*/g, ""), t: (t += 0.3) - 0.3, m };
      }),
    ),
  };
};

const TITLES: MotivationTitle[] = [
  title(0, 2, ["здесь появляется", "фраза по словам"]),
  title(2, 4, ["а главное слово", "стоит *на плашке*"]),
  title(4, 6.6, ["а вопрос", "замирает кадром?"], "freeze"),
  title(6.6, 8, ["и снова тише"]),
];

export const MotivationDemo = () => <MotivationReel seconds={8} shots={SHOTS} titles={TITLES} />;
