import {
  Easing,
  interpolate,
  spring,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { light } from "../../scenes/tokens";

// Вставки на бежевых экранах ролика автора (11.12.2026): «не просто субтитры».
// Рисуются поверх её бежевого кадра на весь экран 1080×1920; субтитры на
// это время скрывает импорт (--inserts, hideCaptions). Времена — секунды от
// начала вставки, их считает агент по пословному тексту. Текст — шрифт
// субтитров (Montserrat Bold): вставка заменяет субтитры, а не сцену-схему.

const ease = Easing.bezier(0.22, 1, 0.36, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT = "Montserrat";

const useFade = () => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  return Math.min(
    interpolate(frame, [0, 6], [0, 1], clamp),
    interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], clamp),
  );
};

/** Список с галочками: пункт приходит, когда его начинают говорить, галочка — следом. */
export const Checklist = ({
  title,
  items,
}: {
  title?: string;
  items: { text: string; at: number }[];
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade();
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fade,
        fontFamily: FONT,
        fontWeight: 700,
        color: light.text,
      }}
    >
      <div
        style={{
          position: "absolute",
          left: 150,
          right: 110,
          top: 960,
          translate: "0 -50%",
          display: "flex",
          flexDirection: "column",
          gap: 40,
        }}
      >
        {title ? (
          <div style={{ fontSize: 34, color: light.textSoft, marginBottom: 4 }}>
            {title}
          </div>
        ) : null}
        {items.map((item, i) => {
          const start = Math.round(item.at * fps);
          const show = interpolate(frame, [start, start + 10], [0, 1], {
            ...clamp,
            easing: ease,
          });
          const tick = spring({
            frame: frame - start - Math.round(0.35 * fps),
            fps,
            config: { damping: 12, stiffness: 180 },
          });
          return (
            <div
              key={i}
              style={{
                display: "flex",
                alignItems: "center",
                gap: 26,
                opacity: show,
                translate: `0 ${(1 - show) * 40}px`,
              }}
            >
              <div
                style={{
                  flex: "none",
                  width: 60,
                  height: 60,
                  borderRadius: 30,
                  border: `3px solid ${light.text}`,
                  background: tick > 0.02 ? light.text : "transparent",
                  display: "grid",
                  placeItems: "center",
                }}
              >
                <svg
                  width="36"
                  height="36"
                  viewBox="0 0 24 24"
                  style={{ scale: String(tick) }}
                >
                  <path
                    d="M5 12.5l4.5 4.5L19 7.5"
                    fill="none"
                    stroke="#E7DCC9"
                    strokeWidth="3.2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </div>
              <div
                style={{ fontSize: 44, lineHeight: 1.15, whiteSpace: "pre" }}
              >
                {item.text}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
};

/** «Стать заметнее»: ряд одинаковых фигурок, на одну падает луч, она растёт; крупное слово. */
export const SpotlightWord = ({
  lead,
  word,
  wordAt,
}: {
  lead: string;
  word: string;
  wordAt: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade();
  const light1 = interpolate(frame, [4, 22], [0, 1], {
    ...clamp,
    easing: ease,
  });
  const wordIn = spring({
    frame: frame - Math.round(wordAt * fps),
    fps,
    config: { damping: 14, stiffness: 150 },
  });
  const grow = interpolate(
    frame,
    [8, Math.round(wordAt * fps) + 10],
    [1, 1.45],
    { ...clamp, easing: ease },
  );
  const figures = [-3, -2, -1, 0, 1, 2, 3];
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fade,
        fontFamily: FONT,
        fontWeight: 700,
        color: light.text,
      }}
    >
      <div
        style={{
          position: "absolute",
          top: 520,
          width: "100%",
          textAlign: "center",
          fontSize: 40,
          color: light.textSoft,
        }}
      >
        {lead}
      </div>
      <div
        style={{
          position: "absolute",
          top: 600,
          width: "100%",
          textAlign: "center",
          fontSize: 92,
          letterSpacing: 2,
          opacity: Math.min(1, wordIn * 1.5),
          scale: String(0.8 + 0.2 * wordIn),
        }}
      >
        {word.toUpperCase()}
      </div>
      {/* луч сверху на центральную фигурку */}
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 820,
          width: 520,
          height: 640,
          translate: "-50% 0",
          opacity: light1,
          background:
            "linear-gradient(180deg, rgba(255,250,240,0) 0%, rgba(255,250,240,.55) 70%, rgba(255,250,240,.8) 100%)",
          clipPath: "polygon(42% 0, 58% 0, 100% 100%, 0 100%)",
          filter: "blur(6px)",
        }}
      />
      <div
        style={{
          position: "absolute",
          left: 540,
          top: 1462,
          width: 420,
          height: 70,
          translate: "-50% -50%",
          borderRadius: "50%",
          background: "rgba(255,250,240,.8)",
          opacity: light1,
          filter: "blur(10px)",
        }}
      />
      {figures.map((k) => {
        const center = k === 0;
        const s = center ? grow : 1;
        return (
          <div
            key={k}
            style={{
              position: "absolute",
              left: 540 + k * 132,
              top: 1460,
              translate: "-50% -100%",
              scale: String(s),
              transformOrigin: "50% 100%",
              opacity: center ? 1 : 1 - 0.55 * light1,
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              gap: 8,
            }}
          >
            <div
              style={{
                width: 46,
                height: 46,
                borderRadius: 23,
                background: center ? light.text : "#796858",
              }}
            />
            <div
              style={{
                width: 78,
                height: 104,
                borderRadius: "39px 39px 14px 14px",
                background: center ? light.text : "#796858",
              }}
            />
          </div>
        );
      })}
    </div>
  );
};

/** Завершающая фраза по центру с сердечком: чуть крупнее субтитров. */
export const FinalWord = ({
  text,
  heartAt = 0.25,
  heart: withHeart = true,
}: {
  text: string;
  heartAt?: number;
  heart?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade();
  const textIn = spring({
    frame,
    fps,
    config: { damping: 16, stiffness: 140 },
  });
  const heart = spring({
    frame: frame - Math.round(heartAt * fps),
    fps,
    config: { damping: 9, stiffness: 160 },
  });
  const beat =
    1 +
    0.05 *
      Math.max(0, Math.sin(((frame - heartAt * fps) / fps) * Math.PI * 2.2));
  return (
    <div
      style={{
        position: "absolute",
        inset: 0,
        opacity: fade,
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        gap: 34,
        fontFamily: FONT,
        fontWeight: 700,
        color: light.text,
      }}
    >
      <div
        style={{
          fontSize: 76,
          opacity: textIn,
          scale: String(0.9 + 0.1 * textIn),
        }}
      >
        {text}
      </div>
      {withHeart ? (
        <svg
          width="96"
          height="96"
          viewBox="0 0 24 24"
          style={{ scale: String(heart * beat) }}
        >
          <path
            d="M12 21s-7.5-4.6-9.6-9.1C.9 8.6 2.8 4.5 6.6 4.5c2.2 0 3.8 1.3 5.4 3.2 1.6-1.9 3.2-3.2 5.4-3.2 3.8 0 5.7 4.1 4.2 7.4C19.5 16.4 12 21 12 21z"
            fill="#7D1F32"
          />
        </svg>
      ) : null}
    </div>
  );
};

/** Крупная цифра пункта («первое», «второе», «третье») в стиле заголовка: засечки и уголки. */
export const NumberMark = ({ n, top = 1190 }: { n: number; top?: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const fade = useFade();
  const pop = spring({ frame, fps, config: { damping: 15, stiffness: 170 } });
  const line = "3px solid #E7DCC9";
  const corners = [
    { left: 0, top: 0, borderLeft: line, borderTop: line },
    { right: 0, top: 0, borderRight: line, borderTop: line },
    { left: 0, bottom: 0, borderLeft: line, borderBottom: line },
    { right: 0, bottom: 0, borderRight: line, borderBottom: line },
  ];
  return (
    <div style={{ position: "absolute", left: "50%", top, width: 230, height: 270, translate: "-50% -50%", scale: String(0.8 + 0.2 * pop), opacity: fade }}>
      {corners.map((corner, i) => (
        <div key={i} style={{ position: "absolute", width: 38, height: 38, ...corner }} />
      ))}
      <div
        style={{
          position: "absolute",
          inset: 0,
          display: "grid",
          placeItems: "center",
          fontFamily: "HookSerif",
          fontSize: 230,
          lineHeight: 1,
          color: "#F7F1E8",
          fontVariantNumeric: "lining-nums",
          textShadow: "0 4px 24px rgba(0,0,0,.85), 0 0 8px rgba(0,0,0,.7)",
        }}
      >
        {n}
      </div>
    </div>
  );
};

/** Рисунки от руки: набор и формат - в Doodles.tsx. */
export { Doodles } from "./Doodles";

/** История точки: пять тихих действий на ролик, см. DotStory.tsx. */
export { DotStory } from "./DotStory";
