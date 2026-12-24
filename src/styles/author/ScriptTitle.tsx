import {
  AbsoluteFill,
  Html5Audio,
  interpolate,
  OffthreadVideo,
  staticFile,
  useCurrentFrame,
} from "remotion";

// Заголовок «каллиграфия + тонкая антиква» (выбор автора 24.12.2026 вместо плюшевых букв).
// Прописные Cormorant, рукописное Great Vibes. Всё в верхней зоне над лицом, y от 290, x 105-975.
type Hook = { caps: string; script: string; to: number };
type Label = {
  n: number;
  text: string;
  size: number;
  from: number;
  to: number;
};

const CREAM = "#FBF3E6";
const SHADOW = "0 2px 20px rgba(20,12,6,.6), 0 0 6px rgba(20,12,6,.35)";
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number) => 1 - (1 - t) ** 3;

const row = (y: number) =>
  ({
    position: "absolute",
    left: 0,
    width: 1080,
    top: y,
    display: "flex",
    justifyContent: "center",
    alignItems: "center",
    whiteSpace: "nowrap",
    lineHeight: 1,
    color: CREAM,
    textShadow: SHADOW,
  }) as const;
const caps = {
  fontFamily: "Cormorant",
  fontWeight: 500,
  letterSpacing: "0.02em",
} as const;
const script = { fontFamily: "Great Vibes", fontWeight: 400 } as const;

const HookTitle = ({ caps: top, script: word, to }: Hook) => {
  const frame = useCurrentFrame();
  if (frame >= to) return null;
  const out = interpolate(frame, [to - 7, to], [1, 0], clamp);
  // с первого кадра всё видно (это обложка), дальше только мягкое оседание
  const settle = ease(interpolate(frame, [0, 26], [0, 1], clamp));
  return (
    <div style={{ opacity: out }}>
      <div
        style={{
          ...row(326),
          ...caps,
          fontSize: 74,
          translate: "0 -50%",
          letterSpacing: `${0.02 + 0.012 * (1 - settle)}em`,
        }}
      >
        {top}
      </div>
      <div
        style={{
          ...row(454),
          ...script,
          fontSize: 158,
          translate: "0 -50%",
          scale: String(1.035 - 0.035 * settle),
        }}
      >
        {word}
      </div>
    </div>
  );
};

const TypeLabel = ({ n, text, size, from, to }: Label) => {
  const frame = useCurrentFrame();
  if (frame < from || frame >= to) return null;
  const out = interpolate(frame, [to - 7, to], [1, 0], clamp);
  const digit = ease(interpolate(frame, [from, from + 8], [0, 1], clamp));
  // слово открывается слева направо, как будто его пишут
  const write = interpolate(frame, [from + 3, from + 19], [-5, 110], clamp);
  return (
    <div style={{ ...row(380), translate: "0 -50%", opacity: out, gap: 44 }}>
      <div
        style={{
          ...caps,
          fontSize: 124,
          fontFeatureSettings: '"lnum"',
          opacity: digit,
          translate: `0 ${(1 - digit) * 16}px`,
        }}
      >
        {n}
      </div>
      <div
        style={{
          ...script,
          fontSize: size,
          padding: "50px 30px",
          margin: "-50px -30px",
          maskImage: `linear-gradient(90deg, #000 ${write - 8}%, transparent ${write}%)`,
        }}
      >
        {text}
      </div>
    </div>
  );
};

export const ScriptReel = ({
  dir,
  hook,
  labels,
}: {
  dir: string;
  hook: Hook;
  labels: Label[];
}) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(`${dir}/base.mp4`)} muted />
    <Html5Audio src={staticFile(`${dir}/base.mp4`)} />
    <HookTitle {...hook} />
    {labels.map((label) => (
      <TypeLabel key={label.n} {...label} />
    ))}
  </AbsoluteFill>
);
