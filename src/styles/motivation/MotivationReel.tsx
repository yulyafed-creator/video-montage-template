import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Interactive,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { MOTIVATION as M } from "./preset";

// Стиль «Мотивация»: природная съёмка под закадровый голос, титры по словам.
//
// Ролик описывается данными, а не кодом: список планов (shots), титры с
// временем каждого слова (titles.json от scripts/motivation.py titles), голос
// и, по желанию, музыка. Склейки прямые, крупность чередуется — это задаётся
// в shots, компонент только показывает.

// --- шрифт: файл автора, если он есть, и запасной Montserrat ---
if (typeof document !== "undefined") {
  const handle = delayRender("Шрифт стиля «Мотивация»");
  const CYR = "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116";
  const LAT = "U+0000-00FF,U+2000-206F";
  Promise.allSettled([
    new FontFace(M.font.family, `url(${staticFile(M.font.file)})`).load().then((face) => document.fonts.add(face)),
    ...(
      [
        ["montserrat-cyrillic-400-normal.woff2", CYR],
        ["montserrat-latin-400-normal.woff2", LAT],
      ] as const
    ).map(([file, unicodeRange]) =>
      new FontFace("MotivationFallback", `url(${staticFile(`fonts/${file}`)})`, { unicodeRange }).load().then((face) => document.fonts.add(face)),
    ),
  ]).finally(() => continueRender(handle));
}

/** План: начало на шкале, клип, секунда в клипе, масштаб, точка фокуса. */
export type MotivationShot = {
  at: number;
  clip: string;
  from: number;
  zoom?: number;
  /** Точка исходного кадра 1080×1920, которая встаёт в центр (кадрирование крупного плана). */
  focus?: [number, number];
  /** Свой фон вместо клипа — для витрины без съёмки. */
  placeholder?: React.ReactNode;
};
/** Слово титра: текст, время, когда оно звучит, и выделено ли бежевой плашкой. */
export type MotivationWord = { w: string; t: number; m?: boolean };
/** Титр; freeze — вставка «стоп-кадр + размытие + вопрос». */
export type MotivationTitle = { start: number; end: number; question: boolean; freeze?: boolean; lines: MotivationWord[][] };

export type MotivationProps = {
  seconds: number;
  shots: MotivationShot[];
  titles: MotivationTitle[];
  voice?: string;
  music?: string;
};

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;

/** Сдвиг, который ставит точку фокуса в центр, не открывая края кадра. */
const framing = (zoom: number, [fx, fy]: [number, number] = [540, 960]) => {
  const cx = Math.min(1080 - 540 / zoom, Math.max(540 / zoom, fx));
  const cy = Math.min(1920 - 960 / zoom, Math.max(960 / zoom, fy));
  return { x: -zoom * (cx - 540), y: -zoom * (cy - 960) };
};

const Shot = ({ shot, length }: { shot: MotivationShot; length: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const z = (shot.zoom ?? 1) * interpolate(frame, [0, length], [1, 1 + M.pushIn], clamp);
  const { x, y } = framing(z, shot.focus);
  const style: React.CSSProperties = {
    width: 1080,
    height: 1920,
    objectFit: "cover",
    scale: String(z),
    translate: `${x}px ${y}px`,
    filter: M.grade,
  };
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      {shot.placeholder ? (
        <div style={style}>{shot.placeholder}</div>
      ) : (
        <Video src={staticFile(shot.clip)} trimBefore={Math.round(shot.from * fps)} muted style={style} />
      )}
    </AbsoluteFill>
  );
};

/** Плёночное зерно: шум меняется каждый кадр, едва заметен. */
const Grain = () => {
  const frame = useCurrentFrame();
  return (
    <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: M.grain.opacity, mixBlendMode: "overlay" }}>
      <filter id="motivation-grain">
        <feTurbulence type="fractalNoise" baseFrequency={M.grain.frequency} numOctaves="2" seed={frame % 24} />
        <feColorMatrix type="saturate" values="0" />
      </filter>
      <rect width="1080" height="1920" filter="url(#motivation-grain)" />
    </svg>
  );
};

type WordLook = { reveal: number; rise: number; blur: number };

/** Слово проявляется, когда звучит: подъём, размытие сходит, прозрачность. */
const Word = ({ word, t, look, last }: { word: MotivationWord; t: number; look: WordLook; last: boolean }) => {
  const p = interpolate(t, [word.t, word.t + look.reveal], [0, 1], { ...clamp, easing: EASE });
  return (
    <span
      style={{
        display: "inline-block",
        marginRight: last ? 0 : "0.28em",
        opacity: p,
        translate: `0 ${(1 - p) * look.rise}px`,
        filter: p < 1 ? `blur(${(1 - p) * look.blur}px)` : undefined,
      }}
    >
      {word.w}
    </span>
  );
};

/** Подряд идущие выделенные слова стоят на одной плашке. */
const segments = (line: MotivationWord[]) =>
  line.reduce<{ mark: boolean; words: MotivationWord[] }[]>((acc, word) => {
    const prev = acc[acc.length - 1];
    if (prev && prev.mark === !!word.m) prev.words.push(word);
    else acc.push({ mark: !!word.m, words: [word] });
    return acc;
  }, []);

/** Титр: слова стоят на своих местах и проявляются, когда звучат. */
const Title = ({ title }: { title: MotivationTitle }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = title.start + frame / fps;
  const q = title.question || !!title.freeze;
  const look: WordLook = q ? M.question : M.title;
  const words = title.lines.flat();
  // «?» приходит вместе с последним словом вопроса, а не после него: вставка короткая.
  const markFrom = words[words.length - 1].t + M.freeze.markDelay;
  const markIn = interpolate(t, [markFrom, markFrom + M.freeze.markIn], [0, 1], { ...clamp, easing: EASE });
  return (
    <div
      style={{
        position: "absolute",
        left: M.title.side,
        right: M.title.side,
        top: M.title.centerY,
        translate: "0 -50%",
        textAlign: "center",
        fontFamily: `${M.font.family}, ${M.font.fallback}`,
        fontSize: q ? M.question.size : M.title.size,
        lineHeight: M.title.lineHeight,
        letterSpacing: q ? M.question.letterSpacing : undefined,
        color: M.title.color,
        textShadow: M.title.shadow,
        opacity: interpolate(t, [title.end - M.title.fadeOut, title.end], [1, 0], clamp),
      }}
    >
      <div style={{ display: "inline-block", position: "relative" }}>
        {title.lines.map((line, i) => (
          <div key={i}>
            {segments(line).map((seg, k, all) => {
              const lastSeg = k === all.length - 1;
              const items = seg.words.map((word, j) => (
                <Word key={j} word={word} t={t} look={look} last={j === seg.words.length - 1 && (lastSeg || seg.mark)} />
              ));
              if (!seg.mark) return <React.Fragment key={k}>{items}</React.Fragment>;
              // Плашка вытягивается слева направо, когда звучит первое выделенное слово.
              const g = interpolate(t, [seg.words[0].t, seg.words[0].t + M.mark.grow], [0, 1], { ...clamp, easing: EASE });
              return (
                <span
                  key={k}
                  style={{
                    display: "inline-block",
                    position: "relative",
                    marginRight: lastSeg ? 0 : "0.28em",
                    padding: `${M.mark.padY} ${M.mark.padX}`,
                    color: M.mark.text,
                    textShadow: "none",
                  }}
                >
                  <span
                    style={{
                      position: "absolute",
                      inset: 0,
                      borderRadius: M.mark.radius,
                      background: M.accent,
                      clipPath: `inset(0 ${(1 - g) * 100}% 0 0 round ${M.mark.radius}px)`,
                    }}
                  />
                  <span style={{ position: "relative" }}>{items}</span>
                </span>
              );
            })}
          </div>
        ))}
        {title.freeze ? (
          // Большой знак вопроса справа над текстом — акцент вставки.
          <div
            style={{
              position: "absolute",
              // Привязка к первой строке: знак стоит одинаково при любом числе строк.
              right: -0.4 * M.freeze.markSize,
              top: -0.8 * M.freeze.markSize,
              fontSize: M.freeze.markSize,
              lineHeight: 1,
              color: M.accent,
              textShadow: "none",
              opacity: markIn,
              scale: String(0.82 + 0.18 * markIn),
              rotate: "8deg",
              filter: markIn < 1 ? `blur(${(1 - markIn) * 10}px)` : undefined,
            }}
          >
            ?
          </div>
        ) : null}
      </div>
    </div>
  );
};

/** Вставка: кадр плана замирает в начале вопроса и постепенно размывается. */
const FreezeInsert = ({ shot, at, length }: { shot: MotivationShot; at: number; length: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const p = interpolate(frame, [0, M.freeze.blurIn * fps], [0, 1], { ...clamp, easing: EASE });
  return (
    <AbsoluteFill style={{ filter: `blur(${p * M.freeze.blur}px) brightness(${1 - (1 - M.freeze.darken) * p})`, scale: "1.06" }}>
      <Freeze frame={at}>
        <Shot shot={shot} length={length} />
      </Freeze>
    </AbsoluteFill>
  );
};

export const MotivationReel = ({ seconds, shots, titles, voice, music }: MotivationProps) => {
  const { fps, durationInFrames } = useVideoConfig();
  const frame = useCurrentFrame();
  const f = (s: number) => Math.round(s * fps);
  const fade = Math.min(
    interpolate(frame, [0, f(M.fadeIn)], [0, 1], clamp),
    interpolate(frame, [durationInFrames - f(M.fadeOut), durationInFrames - 1], [1, 0], clamp),
  );
  return (
    <AbsoluteFill style={{ background: "#000" }}>
      <AbsoluteFill style={{ opacity: fade }}>
        {shots.map((shot, i) => {
          const end = i + 1 < shots.length ? shots[i + 1].at : seconds;
          const length = f(end) - f(shot.at);
          return (
            <Sequence key={i} name={`План ${i + 1} • ${shot.clip.split("/").pop()}`} from={f(shot.at)} durationInFrames={length}>
              <Shot shot={shot} length={length} />
            </Sequence>
          );
        })}
        {titles
          .filter((title) => title.freeze)
          .map((title, i) => {
            // План, который идёт в начале вопроса, и его кадр в этот момент.
            const index = shots.reduce((found, shot, k) => (shot.at <= title.start ? k : found), 0);
            const shot = shots[index];
            const shotEnd = index + 1 < shots.length ? shots[index + 1].at : seconds;
            return (
              <Sequence key={`f${i}`} name={`Стоп-кадр • вопрос ${i + 1}`} from={f(title.start)} durationInFrames={f(title.end) - f(title.start)}>
                <FreezeInsert shot={shot} at={f(title.start) - f(shot.at)} length={f(shotEnd) - f(shot.at)} />
              </Sequence>
            );
          })}
        <AbsoluteFill style={{ background: M.vignette }} />
        <Grain />
        {titles.map((title, i) => (
          <Sequence key={`t${i}`} name={`Титр • ${title.lines[0].map((w) => w.w).join(" ")}`} from={f(title.start)} durationInFrames={f(title.end) - f(title.start)}>
            <Interactive.Div name={`Титр ${i + 1}`} style={{ position: "absolute", inset: 0 }}>
              <Title title={title} />
            </Interactive.Div>
          </Sequence>
        ))}
      </AbsoluteFill>
      {voice ? <Audio name="Голос" src={staticFile(voice)} volume={1} /> : null}
      {music ? <Audio name="Музыка" src={staticFile(music)} volume={1} /> : null}
    </AbsoluteFill>
  );
};
