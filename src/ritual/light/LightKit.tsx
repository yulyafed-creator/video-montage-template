import React from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  Sequence,
  interpolate,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { RitualRoot, useReveal, useTextOnly } from "../kit";
import { Music } from "../timeline";
import { fonts, light, lightGrade } from "../tokens";

// Светлый «журнальный» стиль рилс Selesti Soul: крем, чернила, приглушённое золото,
// фото и видео на всю ширину, текст — на кремовой плашке около середины кадра.
// Безопасная зона: текст в x 96–984, y 620–1340 (ниже 1348 — только левее 862).

export const P = "projects/selesti";

export type Media = {
  src: string;
  video?: boolean;
  start?: number; // секунда начала видео
  zoom?: [number, number];
  pos?: string; // object-position
  rate?: number;
};

/** Фото/видео на весь кадр с медленным приближением. */
export const Full: React.FC<Media & { height?: number }> = ({
  src,
  video,
  start = 0,
  zoom = [1.0, 1.06],
  pos = "50% 50%",
  rate = 1,
  height,
}) => {
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  const textOnly = useTextOnly();
  if (textOnly) return null;
  const s = interpolate(f, [0, durationInFrames], zoom);
  const style: React.CSSProperties = {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: pos,
    transform: `scale(${s})`,
    transformOrigin: pos,
    filter: video ? lightGrade : undefined,
  };
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        top: 0,
        width: "100%",
        height: height ?? "100%",
        overflow: "hidden",
      }}
    >
      {video ? (
        <OffthreadVideo
          src={staticFile(src)}
          startFrom={Math.round(start * fps)}
          playbackRate={rate}
          muted
          style={style}
        />
      ) : (
        <Img src={staticFile(src)} style={style} />
      )}
    </div>
  );
};

/** Мягкое проявление сцены (склейка через 6 кадров). */
export const FadeIn: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const f = useCurrentFrame();
  return (
    <AbsoluteFill
      style={{
        opacity: interpolate(f, [0, 6], [0, 1], { extrapolateRight: "clamp" }),
      }}
    >
      {children}
    </AbsoluteFill>
  );
};

export const LKicker: React.FC<{ children: React.ReactNode; delay?: number }> = ({
  children,
  delay = 0,
}) => (
  <div
    style={{
      fontFamily: fonts.sans,
      fontWeight: 500,
      fontSize: 26,
      letterSpacing: "0.3em",
      textTransform: "uppercase",
      color: light.gold,
      ...useReveal(delay),
    }}
  >
    {children}
  </div>
);

export const LTitle: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 76, style }) => (
  <div
    style={{
      fontFamily: fonts.title,
      fontSize: size,
      lineHeight: 1.08,
      color: light.ink,
      ...useReveal(delay),
      ...style,
    }}
  >
    {children}
  </div>
);

export const LBody: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 36, style }) => (
  <div
    style={{
      fontFamily: fonts.sans,
      fontSize: size,
      lineHeight: 1.42,
      color: light.mute,
      ...useReveal(delay),
      ...style,
    }}
  >
    {children}
  </div>
);

export const LRule: React.FC<{ delay?: number }> = ({ delay = 0 }) => {
  const f = useCurrentFrame();
  const w = interpolate(f, [delay, delay + 16], [0, 88], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
  return (
    <div style={{ width: w, height: 2, background: light.gold, margin: "30px 0" }} />
  );
};

/** Кремовая карточка с текстом поверх фото (в textOnly не рисуется). */
export const Panel: React.FC<{
  top: number;
  height?: number;
  children: React.ReactNode;
}> = ({ top, children }) => {
  const textOnly = useTextOnly();
  return (
    <div
      style={{
        position: "absolute",
        left: 48,
        right: 48,
        top,
        padding: "48px 48px 52px",
        background: textOnly ? "transparent" : light.panel,
        boxShadow: textOnly ? "none" : "0 18px 50px rgba(43,38,34,.12)",
        ...useReveal(0, 12, 18),
      }}
    >
      {children}
    </div>
  );
};

/** Подпись-плашка поверх фото/видео. */
export const Chip: React.FC<{ children: React.ReactNode; delay?: number }> = ({
  children,
  delay = 6,
}) => {
  const textOnly = useTextOnly();
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        top: 1180,
        maxWidth: 760,
        padding: "22px 30px 20px",
        background: textOnly ? "transparent" : light.panel,
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: 30,
        lineHeight: 1.35,
        letterSpacing: "0.12em",
        textTransform: "uppercase",
        color: light.ink,
        ...useReveal(delay),
      }}
    >
      {children}
    </div>
  );
};

export const Brand: React.FC = () => (
  <div
    style={{
      position: "absolute",
      left: 96,
      top: 1290,
      fontFamily: fonts.sans,
      fontWeight: 500,
      fontSize: 22,
      letterSpacing: "0.42em",
      color: light.ink,
      opacity: 0.55,
    }}
  >
    SELESTI SOUL
  </div>
);

/** Кодовое слово в комментариях. */
export const LCode: React.FC<{ word: string; delay?: number }> = ({
  word,
  delay = 14,
}) => (
  <div style={{ marginTop: 34, ...useReveal(delay) }}>
    <div
      style={{
        fontFamily: fonts.sans,
        fontSize: 30,
        color: light.mute,
        marginBottom: 16,
      }}
    >
      напиши в комментариях
    </div>
    <div
      style={{
        display: "inline-block",
        padding: "16px 40px",
        border: `2px solid ${light.ink}`,
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: 40,
        letterSpacing: "0.24em",
        color: light.ink,
      }}
    >
      {word}
    </div>
  </div>
);

// ---------------------------------------------------------------------------
// Сцены

export type LScene =
  | { kind: "full"; frames: number; media: Media; chip?: string }
  | {
      kind: "split"; // фото сверху, текст на креме снизу (от середины кадра)
      frames: number;
      media: Media;
      kicker?: string;
      title: string;
      body?: string;
      size?: number;
      h?: number; // высота фото сверху (для каталожных кадров), иначе на весь кадр
    }
  | {
      kind: "steps";
      frames: number;
      media: Media;
      kicker: string;
      title: string;
      steps: string[];
    }
  | {
      kind: "end";
      frames: number;
      media: Media;
      title: string;
      word?: string;
      body?: string;
      h?: number;
    };

const SPLIT = 1000; // граница фото и кремовой панели

const SceneNode: React.FC<{ s: LScene }> = ({ s }) => {
  if (s.kind === "full")
    return (
      <FadeIn>
        <Full {...s.media} />
        {s.chip && <Chip>{s.chip}</Chip>}
      </FadeIn>
    );
  if (s.kind === "split")
    return (
      <FadeIn>
        <Full {...s.media} height={s.h} />
        <Panel top={s.h ? s.h - 160 : SPLIT}>
          {s.kicker && <LKicker>{s.kicker}</LKicker>}
          <LTitle delay={3} size={s.size ?? 72} style={{ marginTop: s.kicker ? 22 : 0 }}>
            {s.title}
          </LTitle>
          {s.body && (
            <LBody delay={10} style={{ marginTop: 22, maxWidth: 760 }}>
              {s.body}
            </LBody>
          )}
        </Panel>
      </FadeIn>
    );
  if (s.kind === "steps")
    return (
      <FadeIn>
        <Full {...s.media} />
        <Panel top={640}>
          <LKicker>{s.kicker}</LKicker>
          <LTitle delay={3} size={62} style={{ marginTop: 20 }}>
            {s.title}
          </LTitle>
          <LRule delay={6} />
          {s.steps.map((t, i) => (
            <div
              key={t}
              style={{ display: "flex", gap: 26, marginBottom: 26, maxWidth: 780, ...useRevealSafe(10 + i * 8) }}
            >
              <div style={{ fontFamily: fonts.title, fontSize: 44, color: light.gold, width: 56 }}>
                {String(i + 1).padStart(2, "0")}
              </div>
              <div style={{ fontFamily: fonts.sans, fontSize: 32, lineHeight: 1.38, color: light.ink }}>
                {t}
              </div>
            </div>
          ))}
        </Panel>
      </FadeIn>
    );
  return (
    <FadeIn>
      <Full {...s.media} height={s.h} />
      <Panel top={s.h ? s.h - 220 : SPLIT - 60}>
        <LTitle delay={2} size={70}>
          {s.title}
        </LTitle>
        {s.body && (
          <LBody delay={8} style={{ marginTop: 18, maxWidth: 760 }}>
            {s.body}
          </LBody>
        )}
        {s.word && <LCode word={s.word} />}
      </Panel>
    </FadeIn>
  );
};

// хук нельзя вызывать в map условно — обёртка для читаемости
const useRevealSafe = (d: number) => useReveal(d);

export const sceneFrames = (scenes: LScene[]) =>
  scenes.reduce((a, s) => a + s.frames, 0);

export type LightReelProps = {
  textOnly?: boolean;
  scenes: LScene[];
  music: string;
  musicStart?: number;
};

export const LightReel: React.FC<LightReelProps> = ({
  textOnly = false,
  scenes,
  music,
  musicStart = 0,
}) => {
  let at = 0;
  const total = sceneFrames(scenes);
  return (
    <RitualRoot textOnly={textOnly}>
      {!textOnly && <AbsoluteFill style={{ background: light.cream }} />}
      {scenes.map((s, i) => {
        const from = at;
        at += s.frames;
        return (
          <Sequence key={i} from={from} durationInFrames={s.frames} name={`${i + 1} ${s.kind}`}>
            <SceneNode s={s} />
          </Sequence>
        );
      })}
      {!textOnly && <Music src={`${P}/music/${music}`} start={musicStart} total={total} />}
    </RitualRoot>
  );
};

// ---------------------------------------------------------------------------
// «Останови видео» в светлом стиле: жёсткая смена посланий каждые STEP кадров.

const INTRO = 75;
const STEP = 12;
const OUTRO = 90;
export const lightFlashFrames = (n: number) => INTRO + n * STEP + OUTRO;

export type LightFlashProps = {
  textOnly?: boolean;
  kicker: string;
  title: string;
  messages: string[];
  media: Media;
  outro: string;
  outroBody: string;
  music: string;
  musicStart?: number;
};

const FlashCard: React.FC<{ n: number; text: string }> = ({ n, text }) => {
  const textOnly = useTextOnly();
  return (
    <div
      style={{
        position: "absolute",
        left: 120,
        right: 120,
        top: 640,
        height: 620,
        background: textOnly ? "transparent" : light.panel,
        border: textOnly ? "none" : `2px solid ${light.gold}`,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 64px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: fonts.sans,
          fontWeight: 500,
          fontSize: 26,
          letterSpacing: "0.4em",
          color: light.gold,
        }}
      >
        № {String(n).padStart(2, "0")}
      </div>
      <div
        style={{
          fontFamily: fonts.title,
          fontSize: text.length > 60 ? 52 : 60,
          lineHeight: 1.2,
          color: light.ink,
          marginTop: 30,
        }}
      >
        {text}
      </div>
    </div>
  );
};

const Pause: React.FC = () => {
  const f = useCurrentFrame();
  const textOnly = useTextOnly();
  return (
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        top: 1290,
        textAlign: "center",
      }}
    >
      <span
        style={{
          display: "inline-block",
          padding: "12px 26px",
          background: textOnly ? "transparent" : light.panel,
          fontFamily: fonts.sans,
          fontWeight: 500,
          fontSize: 26,
          letterSpacing: "0.3em",
          color: light.ink,
          opacity: 0.6 + 0.4 * Math.abs(Math.sin(f / 9)),
        }}
      >
        ❚❚ ПАУЗА
      </span>
    </div>
  );
};

export const LightFlash: React.FC<LightFlashProps> = ({
  textOnly = false,
  kicker,
  title,
  messages,
  media,
  outro,
  outroBody,
  music,
  musicStart = 0,
}) => {
  const total = lightFlashFrames(messages.length);
  const run = messages.length * STEP;
  return (
    <RitualRoot textOnly={textOnly}>
      {!textOnly && <AbsoluteFill style={{ background: light.cream }} />}
      <Sequence durationInFrames={total} name="Фон">
        <Full {...media} zoom={[1.08, 1.0]} />
      </Sequence>
      <Sequence durationInFrames={INTRO} name="Вступление">
        <Panel top={640}>
          <LKicker>{kicker}</LKicker>
          <LTitle delay={3} size={84} style={{ marginTop: 26 }}>
            {title}
          </LTitle>
        </Panel>
      </Sequence>
      <Sequence from={INTRO} durationInFrames={run} name="Послания">
        {messages.map((m, i) => (
          <Sequence key={m} from={i * STEP} durationInFrames={STEP} layout="none">
            <FlashCard n={i + 1} text={m} />
          </Sequence>
        ))}
        <Pause />
      </Sequence>
      <Sequence from={INTRO + run} durationInFrames={OUTRO} name="Финал">
        <Panel top={700}>
          <LTitle size={76}>{outro}</LTitle>
          <LBody delay={8} style={{ marginTop: 24 }}>
            {outroBody}
          </LBody>
        </Panel>
      </Sequence>
      {!textOnly && <Music src={`${P}/music/${music}`} start={musicStart} total={total} />}
    </RitualRoot>
  );
};
