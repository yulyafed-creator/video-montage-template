import React, { createContext, useContext, useEffect, useState } from "react";
import {
  AbsoluteFill,
  Img,
  OffthreadVideo,
  interpolate,
  random,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
  Easing,
  cancelRender,
  continueRender,
  delayRender,
} from "remotion";
import { loadRitualFonts } from "./fonts";
import { fonts, grade, pad, ritual } from "./tokens";

// ---------------------------------------------------------------------------
// Режим textOnly: только титры на зелёном фоне — для проверки безопасной зоны
// (scripts/reel-tools.py safe). Все слои-картинки в этом режиме не рисуются.
const TextOnly = createContext(false);
export const useTextOnly = () => useContext(TextOnly);

export const RitualRoot: React.FC<{
  textOnly?: boolean;
  children: React.ReactNode;
}> = ({ textOnly = false, children }) => {
  const [handle] = useState(() => delayRender("Loading ritual fonts"));
  useEffect(() => {
    loadRitualFonts()
      .then(() => continueRender(handle))
      .catch(cancelRender);
  }, [handle]);
  return (
    <TextOnly.Provider value={textOnly}>
      <AbsoluteFill
        style={{
          background: textOnly ? "#00ff00" : ritual.night,
          overflow: "hidden",
        }}
      >
        {children}
      </AbsoluteFill>
    </TextOnly.Provider>
  );
};

const ease = Easing.bezier(0.22, 1, 0.36, 1);

/** Плавное проявление: из размытия снизу. */
export const useReveal = (delay = 0, dur = 14, dy = 26) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [delay, delay + dur], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return {
    opacity: t,
    transform: `translateY(${(1 - t) * dy}px)`,
    filter: `blur(${(1 - t) * 8}px)`,
  } as React.CSSProperties;
};

/** Уход в конце сцены (последние `dur` кадров). */
export const useExit = (dur = 8) => {
  const f = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return interpolate(f, [durationInFrames - dur, durationInFrames], [1, 0], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
  });
};

// ---------------------------------------------------------------------------
// Фоны

type BgProps = {
  src: string;
  video?: boolean;
  /** Секунда исходника, с которой начинается видео. */
  startFrom?: number;
  playbackRate?: number;
  zoom?: [number, number];
  drift?: [number, number];
  position?: string;
  filter?: string;
  shade?: number;
  vignette?: boolean;
};

export const Bg: React.FC<BgProps> = ({
  src,
  video = false,
  startFrom = 0,
  playbackRate = 1,
  zoom = [1, 1.08],
  drift = [0, 0],
  position = "50% 50%",
  filter = grade,
  shade = 1,
  vignette = true,
}) => {
  const textOnly = useTextOnly();
  const f = useCurrentFrame();
  const { durationInFrames, fps } = useVideoConfig();
  if (textOnly) return null;
  const p = f / Math.max(1, durationInFrames - 1);
  const s = zoom[0] + (zoom[1] - zoom[0]) * p;
  const x = drift[0] + (drift[1] - drift[0]) * p;
  const style: React.CSSProperties = {
    position: "absolute",
    inset: 0,
    width: "100%",
    height: "100%",
    objectFit: "cover",
    objectPosition: position,
    filter,
    transform: `translateX(${x}px) scale(${s})`,
  };
  return (
    <AbsoluteFill>
      {video ? (
        <OffthreadVideo
          src={staticFile(src)}
          muted
          startFrom={Math.round(startFrom * fps)}
          playbackRate={playbackRate}
          style={style}
        />
      ) : (
        <Img src={staticFile(src)} style={style} />
      )}
      {shade > 0 && (
        <AbsoluteFill
          style={{
            opacity: shade,
            background:
              "linear-gradient(180deg,rgba(14,12,10,.72) 0%,rgba(14,12,10,.55) 28%,rgba(14,12,10,.5) 50%,rgba(14,12,10,.15) 72%,rgba(14,12,10,.75) 100%)",
          }}
        />
      )}
      {vignette && (
        <AbsoluteFill
          style={{
            background:
              "radial-gradient(ellipse at 50% 55%,transparent 45%,rgba(0,0,0,.6) 100%)",
          }}
        />
      )}
    </AbsoluteFill>
  );
};

/** Дым поверх кадра (видео на чёрном, режим screen). */
export const Smoke: React.FC<{ opacity?: number; startFrom?: number }> = ({
  opacity = 0.28,
  startFrom = 4,
}) => {
  const textOnly = useTextOnly();
  const { fps } = useVideoConfig();
  if (textOnly) return null;
  return (
    <AbsoluteFill style={{ mixBlendMode: "screen", opacity }}>
      <OffthreadVideo
        src={staticFile("projects/selesti/stock/50945.mp4")}
        muted
        startFrom={Math.round(startFrom * fps)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          filter: "sepia(.6) saturate(1.4) brightness(.9)",
        }}
      />
    </AbsoluteFill>
  );
};

/** Золотая пыль: медленно поднимается и мерцает. */
export const Dust: React.FC<{ count?: number; seed?: string }> = ({
  count = 42,
  seed = "dust",
}) => {
  const textOnly = useTextOnly();
  const f = useCurrentFrame();
  if (textOnly) return null;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      {Array.from({ length: count }, (_, i) => {
        const x = random(`${seed}x${i}`) * 1080;
        const y0 = random(`${seed}y${i}`) * 1920;
        const speed = 0.4 + random(`${seed}s${i}`) * 1.2;
        const size = 2 + random(`${seed}r${i}`) * 4;
        const y = (((y0 - f * speed) % 1920) + 1920) % 1920;
        const tw =
          0.35 +
          0.65 * Math.abs(Math.sin(f / (12 + random(`${seed}t${i}`) * 20) + i));
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.sin(f / 40 + i) * 12,
              top: y,
              width: size,
              height: size,
              borderRadius: "50%",
              background:
                "radial-gradient(circle,#f8e2ad 0%,rgba(248,226,173,0) 70%)",
              opacity: tw * 0.9,
              boxShadow: `0 0 ${size * 3}px rgba(248,226,173,.6)`,
            }}
          />
        );
      })}
    </AbsoluteFill>
  );
};

/** Тёплая вспышка свечи на входе сцены. */
export const Flash: React.FC<{ dur?: number; strength?: number }> = ({
  dur = 7,
  strength = 0.6,
}) => {
  const textOnly = useTextOnly();
  const f = useCurrentFrame();
  if (textOnly) return null;
  const o = interpolate(f, [0, dur], [strength, 0], {
    extrapolateRight: "clamp",
  });
  return (
    <AbsoluteFill
      style={{
        background:
          "radial-gradient(circle at 50% 45%,#ffe2a8 0%,#c98a3a 55%,#3a2410 100%)",
        mixBlendMode: "screen",
        opacity: o,
      }}
    />
  );
};

// ---------------------------------------------------------------------------
// Предмет

/**
 * Карточка-фото в золотой рамке поверх природного фона. Каталожные снимки на
 * белом не вырезаем (свет не совпадает с фоном) — показываем их как карточку.
 */
export const PhotoCard: React.FC<{
  src: string;
  width?: number;
  height?: number;
  cx?: number;
  cy?: number;
  delay?: number;
  position?: string;
  zoom?: [number, number];
  tilt?: number;
}> = ({
  src,
  width = 760,
  height = 900,
  cx = 540,
  cy = 1080,
  delay = 2,
  position = "50% 50%",
  zoom = [1.0, 1.06],
  tilt = 0,
}) => {
  const textOnly = useTextOnly();
  const f = useCurrentFrame();
  const { fps, durationInFrames } = useVideoConfig();
  if (textOnly) return null;
  const s = spring({
    frame: f - delay,
    fps,
    config: { damping: 20, mass: 0.8 },
  });
  const p = f / Math.max(1, durationInFrames - 1);
  return (
    <div
      style={{
        position: "absolute",
        left: cx - width / 2,
        top: cy - height / 2,
        width,
        height,
        borderRadius: 22,
        overflow: "hidden",
        border: `2px solid ${ritual.gold}`,
        boxShadow: "0 40px 80px rgba(0,0,0,.6), 0 0 0 10px rgba(14,12,10,.35)",
        opacity: s,
        transform: `translateY(${(1 - s) * 60}px) rotate(${tilt * s}deg) scale(${0.92 + 0.08 * s})`,
      }}
    >
      <Img
        src={staticFile(src)}
        style={{
          width: "100%",
          height: "100%",
          objectFit: "cover",
          objectPosition: position,
          filter: "saturate(.92) contrast(1.05) brightness(.95) sepia(.08)",
          transform: `scale(${zoom[0] + (zoom[1] - zoom[0]) * p})`,
        }}
      />
    </div>
  );
};

/** Выноска: кружок вокруг детали + линия к подписи. */
export const Callout: React.FC<{
  cx: number;
  cy: number;
  r: number;
  to: [number, number];
  delay?: number;
}> = ({ cx, cy, r, to, delay = 6 }) => {
  const textOnly = useTextOnly();
  const f = useCurrentFrame();
  if (textOnly) return null;
  const t = interpolate(f, [delay, delay + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const t2 = interpolate(f, [delay + 10, delay + 26], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const circ = 2 * Math.PI * r;
  const ang = Math.atan2(to[1] - cy, to[0] - cx);
  const sx = cx + Math.cos(ang) * r;
  const sy = cy + Math.sin(ang) * r;
  const len = Math.hypot(to[0] - sx, to[1] - sy);
  return (
    <svg width={1080} height={1920} style={{ position: "absolute", inset: 0 }}>
      <circle
        cx={cx}
        cy={cy}
        r={r}
        fill="none"
        stroke={ritual.goldSoft}
        strokeWidth={2.5}
        strokeDasharray={circ}
        strokeDashoffset={circ * (1 - t)}
        transform={`rotate(-90 ${cx} ${cy})`}
        style={{ filter: "drop-shadow(0 0 14px rgba(227,201,143,.55))" }}
      />
      <line
        x1={sx}
        y1={sy}
        x2={to[0]}
        y2={to[1]}
        stroke={ritual.goldSoft}
        strokeWidth={2}
        strokeDasharray={len}
        strokeDashoffset={len * (1 - t2)}
      />
      <circle cx={to[0]} cy={to[1]} r={6 * t2} fill={ritual.goldSoft} />
    </svg>
  );
};

// ---------------------------------------------------------------------------
// Текст

const shadowText = "0 2px 18px rgba(0,0,0,.55)";

export const Kicker: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 28, style }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return (
    <div
      style={{
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: size,
        letterSpacing: `${0.62 - 0.2 * t}em`,
        textTransform: "uppercase",
        color: ritual.goldSoft,
        opacity: t,
        textShadow: shadowText,
        ...style,
      }}
    >
      {children}
    </div>
  );
};

export const Title: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 100, style }) => (
  <div
    style={{
      fontFamily: fonts.title,
      fontSize: size,
      lineHeight: 1.04,
      color: ritual.cream,
      textShadow: shadowText,
      ...useReveal(delay),
      ...style,
    }}
  >
    {children}
  </div>
);

/** Рукописное слово-акцент «пишется» слева направо. */
export const Script: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 96, style }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [delay, delay + 20], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: Easing.inOut(Easing.quad),
  });
  return (
    <div
      style={{
        fontFamily: fonts.script,
        fontSize: size,
        lineHeight: 1.1,
        color: ritual.gold,
        clipPath: `inset(-20% ${(1 - t) * 100}% -20% -5%)`,
        textShadow: "0 2px 16px rgba(0,0,0,.6)",
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Название камня: капс с разрядкой. */
export const Stone: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 84, style }) => (
  <div
    style={{
      fontFamily: fonts.sans,
      fontWeight: 500,
      fontSize: size,
      letterSpacing: "0.22em",
      color: ritual.cream,
      textShadow: shadowText,
      whiteSpace: "nowrap",
      ...useReveal(delay),
      ...style,
    }}
  >
    {children}
  </div>
);

export const Body: React.FC<{
  children: React.ReactNode;
  delay?: number;
  size?: number;
  style?: React.CSSProperties;
}> = ({ children, delay = 0, size = 44, style }) => (
  <div
    style={{
      fontFamily: fonts.title,
      fontSize: size,
      lineHeight: 1.22,
      color: ritual.creamSoft,
      textShadow: shadowText,
      ...useReveal(delay),
      ...style,
    }}
  >
    {children}
  </div>
);

/** Тонкая золотая линия, которая «вытягивается». */
export const Rule: React.FC<{
  delay?: number;
  width?: number;
  align?: "left" | "center";
}> = ({ delay = 0, width = 380, align = "left" }) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [delay, delay + 16], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  return (
    <div
      style={{
        height: 2,
        width: width * t,
        margin: align === "center" ? "26px auto" : "26px 0",
        background:
          align === "center"
            ? `linear-gradient(90deg,transparent,${ritual.gold},transparent)`
            : `linear-gradient(90deg,${ritual.gold},transparent)`,
      }}
    />
  );
};

/** Орнамент ─── ✦ ───. */
export const Ornament: React.FC<{ delay?: number; glyph?: string }> = ({
  delay = 0,
  glyph = "✦",
}) => {
  const f = useCurrentFrame();
  const t = interpolate(f, [delay, delay + 18], [0, 1], {
    extrapolateLeft: "clamp",
    extrapolateRight: "clamp",
    easing: ease,
  });
  const line = (flip: boolean) => (
    <div
      style={{
        height: 1.5,
        width: 150 * t,
        background: `linear-gradient(${flip ? 270 : 90}deg,transparent,${ritual.gold})`,
      }}
    />
  );
  return (
    <div
      style={{
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        gap: 18,
        color: ritual.gold,
        fontSize: 30,
        opacity: t,
      }}
    >
      {line(false)}
      <span>{glyph}</span>
      {line(true)}
    </div>
  );
};

/** Блок текста в верхней части безопасной зоны. */
export const TopBlock: React.FC<{
  children: React.ReactNode;
  align?: "left" | "center";
  top?: number;
}> = ({ children, align = "left", top = pad.top }) => {
  const exit = useExit();
  return (
    <div
      style={{
        position: "absolute",
        left: pad.x,
        right: pad.x,
        top,
        textAlign: align,
        opacity: exit,
      }}
    >
      {children}
    </div>
  );
};

/** Знак бренда в финале. Логотип не рисуем — только надпись, пока нет официального файла. */
export const Wordmark: React.FC<{ delay?: number }> = ({ delay = 0 }) => (
  <div style={{ textAlign: "center", ...useReveal(delay) }}>
    <Ornament delay={delay} glyph="☾" />
    <div
      style={{
        fontFamily: fonts.title,
        fontSize: 60,
        letterSpacing: "0.24em",
        color: ritual.cream,
        marginTop: 22,
        textShadow: shadowText,
      }}
    >
      SELESTI SOUL
    </div>
    <div
      style={{
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: 22,
        letterSpacing: "0.4em",
        color: ritual.goldSoft,
        marginTop: 14,
      }}
    >
      РЕСУРСНЫЕ УКРАШЕНИЯ
    </div>
  </div>
);

/** Кнопка-призыв: кодовое слово в комментариях. */
export const CodeWord: React.FC<{
  word: string;
  note?: string;
  delay?: number;
}> = ({ word, note = "напиши в комментариях", delay = 0 }) => (
  <div style={{ textAlign: "center", ...useReveal(delay) }}>
    <div
      style={{
        fontFamily: fonts.sans,
        fontSize: 34,
        color: ritual.creamSoft,
        marginBottom: 18,
      }}
    >
      {note}
    </div>
    <div
      style={{
        display: "inline-block",
        padding: "18px 46px",
        border: `2px solid ${ritual.gold}`,
        borderRadius: 999,
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: 52,
        letterSpacing: "0.22em",
        color: ritual.goldSoft,
        background: "rgba(14,12,10,.45)",
      }}
    >
      {word}
    </div>
  </div>
);
