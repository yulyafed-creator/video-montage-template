import { useCurrentFrame } from "remotion";

// Субтитры в манере роликов автора: слово печатается по буквам, как будто его
// набирают, — «б» → «бы» → «было». При typeFramesPerChar 0 слово появляется
// целиком (так автор выбрала для роликов с 10.12.2026). Текст передаётся целиком (виден и правится
// в Studio), а на экране — уже набранная часть. Кадры считаются от появления
// субтитра: узел Interactive.Div — это Sequence.

export const TypeOn = ({ text, frames }: { text: string; frames: number }) => {
  const frame = useCurrentFrame();
  const shown = frames <= 0 ? text.length : Math.min(text.length, Math.floor(((frame + 1) / frames) * text.length) + 1);
  return <>{text.slice(0, shown)}</>;
};

/**
 * Фраза из нескольких слов: каждое слово допечатывается в момент, когда звучит,
 * и уже набранные остаются на экране до конца фразы — глаз успевает прочитать.
 * items — пары [слово, кадр начала от появления субтитра].
 */
export const WordsOn = ({ items, perChar }: { items: [string, number][]; perChar: number }) => {
  const frame = useCurrentFrame();
  const shown = items.filter(([, at]) => frame >= at);
  return (
    <>
      {shown.map(([word, at], i) => (
        <span key={i}>
          {i ? " " : ""}
          {perChar <= 0 ? word : word.slice(0, Math.min(word.length, Math.floor((frame - at + 1) / perChar) + 1))}
        </span>
      ))}
    </>
  );
};
