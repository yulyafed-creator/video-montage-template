import { useCurrentFrame } from "remotion";

// Субтитры в манере роликов автора: слово печатается по буквам, как будто его
// набирают, — «б» → «бы» → «было». Текст передаётся целиком (виден и правится
// в Studio), а на экране — уже набранная часть. Кадры считаются от появления
// субтитра: узел Interactive.Div — это Sequence.

export const TypeOn = ({ text, frames }: { text: string; frames: number }) => {
  const frame = useCurrentFrame();
  const shown = frames <= 0 ? text.length : Math.min(text.length, Math.floor(((frame + 1) / frames) * text.length) + 1);
  return <>{text.slice(0, shown)}</>;
};
