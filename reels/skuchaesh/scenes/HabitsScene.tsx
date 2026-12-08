import React from "react";
import { Interactive, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { at, beat, css, drift, enter } from "../../scenes/motion";
import { accent, palette } from "../../scenes/tokens";
import { Emoji } from "../../scenes/chips";
import { Pane, Sparks } from "./kit";

// «Привычки вместе смотреть сериалы по вечерам, привычки куда-то ходить,
// скидывать какие-то смешные мемы и рилсы в инстаграм.»
//
// Три окна рядом — список копится, как в речи. Каждое приходит на своей фразе
// и живёт, пока о нём говорят; прошлые остаются, но приглушаются.
//   1. Вечер: две чашки на столике («вместе»), экран загорается, идёт серия
//      («сериалы»), за окном встаёт луна и загораются звёзды («по вечерам»).
//   2. Прогулка: на закате по парку шаги идут по тропинке к точке на карте.
//   3. Телефон: «печатает…», прилетает мем, потом рилс, на рилс ставится сердце.
// Это форма переписки, не копия Instagram: чужой интерфейс без референса не рисуем.
//
// Холст 944×465, кадры от начала сцены (30 к/с, 10,10–17,45 с ролика).

const P1 = 0; // «Привычки»
const CUPS = 12; // «вместе»
const PLAY = 28; // «сериалы»
const MOON = 42; // «по вечерам»
const P2 = 64; // «привычки куда-то»
const WALK = 78; // «куда-то ходить»
const PIN = 108;
const P3 = 110; // «скидывать»
const MEME = 134; // «смешные»
const LAUGH = 147; // «мемы»
const REEL = 166; // «рилсы»
const LIKE = 180; // «в инстаграм»

const PANE = { w: 290, h: 420, y: 22 };
const STEP = PANE.w + 18;

const Evening = () => {
  const frame = useCurrentFrame();
  const screen = at(frame, PLAY, PLAY + 10);
  const progress = at(frame, PLAY, PLAY + 150, 0.06, 0.7);
  const moon = at(frame, MOON, MOON + 22);
  return (
    <>
      {/* Тёплый свет лампы в комнате. */}
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse at 25% 85%, rgba(192,161,123,.28), transparent 60%)" }} />
      {/* Окно: вечереет, встаёт луна, загораются звёзды. */}
      <div
        style={{
          position: "absolute",
          right: 20,
          top: 20,
          width: 100,
          height: 120,
          borderRadius: 14,
          overflow: "hidden",
          border: "3px solid rgba(231,220,201,.25)",
          background: `linear-gradient(180deg, rgba(${40 - moon * 20},${40 - moon * 15},${70 - moon * 20},1), rgba(${121 - moon * 60},${90 - moon * 40},${80 - moon * 30},1))`,
        }}
      >
        <div style={{ position: "absolute", left: 22, top: 90 - moon * 72, opacity: 0.3 + moon * 0.7 }}>
          <Emoji name="crescent_moon" size={56} />
        </div>
        {[
          [14, 22],
          [70, 14],
          [80, 56],
        ].map(([x, y], i) => (
          <div key={i} style={{ position: "absolute", left: x, top: y, width: 4, height: 4, borderRadius: 4, background: "#f3ece1", opacity: at(frame, MOON + 10 + i * 4, MOON + 18 + i * 4) * (0.6 + 0.4 * Math.sin(frame / 6 + i)) }} />
        ))}
        <div style={{ position: "absolute", left: "50%", top: 0, bottom: 0, width: 3, background: "rgba(231,220,201,.25)" }} />
      </div>
      {/* Экран: загорается на «сериалы», по нему идёт серия. */}
      <div style={{ position: "absolute", left: 20, top: 30, width: 150, height: 100, borderRadius: 10, background: "#796858", border: "5px solid #15120f", overflow: "hidden" }}>
        <div style={{ position: "absolute", inset: 0, opacity: screen, background: `radial-gradient(ellipse at ${40 + drift(frame, 50, 12)}% 45%, ${accent}, #65705B 60%, #2a241f)` }} />
        <div style={{ position: "absolute", left: 8, right: 8, bottom: 7, height: 4, borderRadius: 4, background: "rgba(255,255,255,.2)", opacity: screen }}>
          <div style={{ width: `${progress * 100}%`, height: "100%", borderRadius: 4, background: "#f3ece1" }} />
        </div>
      </div>
      <div style={{ position: "absolute", left: 85, top: 135, width: 20, height: 14, background: "#15120f" }} />
      {/* Свет экрана на комнату. */}
      <div style={{ position: "absolute", left: 0, top: 120, width: 290, height: 200, opacity: screen * (0.35 + drift(frame, 30, 0.08)), background: "radial-gradient(ellipse at 30% 0%, rgba(192,161,123,.35), transparent 70%)" }} />
      {/* Диван, столик, две чашки и попкорн. */}
      <div style={{ position: "absolute", left: 6, top: 238 }}>
        <Emoji name="couch_and_lamp" size={160} />
      </div>
      <div style={{ position: "absolute", left: 150, top: 352, width: 126, height: 10, borderRadius: 6, background: "rgba(231,220,201,.25)" }} />
      {[0, 1].map((i) => {
        const cup = enter(frame, CUPS + i * 6, 14);
        return (
          <div key={i} style={{ position: "absolute", left: 152 + i * 46, top: 300, ...css(cup) }}>
            <Emoji name="hot_beverage" size={56} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 222, top: 296, ...css(enter(frame, PLAY + 8, 14)) }}>
        <Emoji name="popcorn" size={58} />
      </div>
    </>
  );
};

const Walk = () => {
  const frame = useCurrentFrame();
  const draw = at(frame, P2 + 6, WALK + 12);
  const pin = enter(frame, PIN - 10, 16);
  const path = "M 70 410 C 40 330, 230 320, 170 250 S 90 170, 200 120";
  const steps = [
    [78, 372],
    [118, 322],
    [180, 280],
    [140, 215],
    [150, 160],
  ];
  return (
    <>
      {/* Закатное небо и трава. */}
      <div style={{ position: "absolute", inset: 0, background: "linear-gradient(180deg,#7a4a3a 0%,#b07a55 30%,#c0a17b 45%,#65705B 46%,#4b5444 100%)" }} />
      <div style={{ position: "absolute", left: 120, top: 92, width: 70, height: 70, borderRadius: 70, background: "rgba(243,200,140,.85)", filter: "blur(2px)", translate: `0px ${at(frame, P2, PIN + 60, 0, 14)}px` }} />
      <svg width="290" height="420" style={{ position: "absolute", inset: 0 }}>
        <path d={path} fill="none" stroke="rgba(231,220,201,.55)" strokeWidth="26" strokeLinecap="round" strokeDasharray="900" strokeDashoffset={900 * (1 - draw)} />
      </svg>
      {[
        { x: 8, y: 150, s: 92, d: 0 },
        { x: 200, y: 200, s: 96, d: 4 },
        { x: 10, y: 250, s: 80, d: 8 },
        { x: 196, y: 330, s: 84, d: 12 },
      ].map((t, i) => (
        <div key={i} style={{ position: "absolute", left: t.x, top: t.y, ...css(enter(frame, P2 + t.d, 14)), rotate: `${drift(frame, 90, 1.5, i * 0.3)}deg`, transformOrigin: "bottom center" }}>
          <Emoji name="deciduous_tree" size={t.s} />
        </div>
      ))}
      {/* Шаги — по одному, как идут ноги. */}
      {steps.map(([x, y], i) => {
        const s = enter(frame, WALK + i * 6, 10);
        return (
          <div key={i} style={{ position: "absolute", left: x - 24, top: y - 24, ...css(s), rotate: `${-20 + s.rotate}deg`, filter: "brightness(1.8)" }}>
            <Emoji name="footprints" size={48} />
          </div>
        );
      })}
      <div style={{ position: "absolute", left: 170, top: 56, ...css(pin), scale: String(pin.scale * beat(frame, PIN + 6, 14, 0.2)) }}>
        <Emoji name="round_pushpin" size={72} />
      </div>
      <Sparks from={PIN + 6} x={206} y={110} r={60} />
    </>
  );
};

const Phone = () => {
  const frame = useCurrentFrame();
  const c = palette(false);
  const typing = frame >= P3 + 4 && frame < MEME;
  const meme = enter(frame, MEME, 16);
  const laugh = enter(frame, LAUGH, 12);
  const reel = enter(frame, REEL, 16);
  const like = enter(frame, LIKE, 14);
  const bubble = (mine: boolean): React.CSSProperties => ({
    position: "absolute",
    borderRadius: 18,
    background: mine ? `${accent}44` : "rgba(231,220,201,.1)",
    border: `1px solid ${mine ? `${accent}88` : c.line}`,
    padding: 8,
  });
  return (
    <>
      {/* Корпус телефона. */}
      <div style={{ position: "absolute", left: 34, top: 18, width: 222, height: 384, borderRadius: 36, background: "#15120f", border: "3px solid rgba(231,220,201,.22)" }}>
        <div style={{ position: "absolute", left: 81, top: 10, width: 60, height: 16, borderRadius: 10, background: "#000" }} />
        <div style={{ position: "absolute", left: 12, top: 38, right: 12, height: 26, borderBottom: `1px solid ${c.line}`, display: "flex", alignItems: "center", gap: 8 }}>
          <div style={{ width: 20, height: 20, borderRadius: 20, background: "#796858" }} />
          <div style={{ width: 70, height: 8, borderRadius: 8, background: "rgba(231,220,201,.3)" }} />
        </div>
      </div>
      {/* «Печатает…» до первого сообщения. */}
      {typing ? (
        <div style={{ ...bubble(false), left: 50, top: 92, display: "flex", gap: 6, padding: "12px 14px" }}>
          {[0, 1, 2].map((i) => (
            <div key={i} style={{ width: 9, height: 9, borderRadius: 9, background: "#e7dcc9", opacity: 0.35 + 0.65 * Math.max(0, Math.sin((frame - i * 4) / 4)) }} />
          ))}
        </div>
      ) : null}
      {/* Мем. */}
      <div style={{ ...bubble(false), left: 50, top: 86, ...css(meme), transformOrigin: "left top" }}>
        <div style={{ width: 130, height: 96, borderRadius: 12, background: "linear-gradient(160deg,#796858,#40372F)", display: "flex", alignItems: "center", justifyContent: "center" }}>
          <div style={{ scale: String(beat(frame, MEME + 12, 16, 0.25)), rotate: `${drift(frame, 20, 8)}deg` }}>
            <Emoji name="face_with_tears_of_joy" size={64} />
          </div>
        </div>
      </div>
      {/* Ответ смехом. */}
      <div style={{ ...bubble(true), left: 168, top: 196, display: "flex", gap: 2, ...css(laugh), transformOrigin: "right center" }}>
        <Emoji name="face_with_tears_of_joy" size={30} />
        <Emoji name="face_with_tears_of_joy" size={30} />
      </div>
      {/* Рилс — вертикальное видео с кнопкой и полосой. */}
      <div style={{ ...bubble(false), left: 50, top: 244, ...css(reel), transformOrigin: "left center" }}>
        <div style={{ position: "relative", width: 86, height: 128, borderRadius: 12, overflow: "hidden", background: `linear-gradient(${180 + drift(frame, 60, 20)}deg,#65705B,#c0a17b 60%,#40372F)` }}>
          <div style={{ position: "absolute", left: 32, top: 46, width: 0, height: 0, borderTop: "18px solid transparent", borderBottom: "18px solid transparent", borderLeft: "28px solid rgba(243,236,225,.92)" }} />
          <div style={{ position: "absolute", left: 6, right: 6, bottom: 6, height: 4, borderRadius: 4, background: "rgba(255,255,255,.25)" }}>
            <div style={{ width: `${at(frame, REEL + 8, REEL + 60) * 100}%`, height: "100%", borderRadius: 4, background: "#f3ece1" }} />
          </div>
        </div>
        <div style={{ position: "absolute", right: -22, bottom: -12, ...css(like), scale: String(like.scale * beat(frame, LIKE + 10, 14, 0.3)) }}>
          <Emoji name="red_heart" size={44} />
        </div>
      </div>
      <Sparks from={LIKE + 6} x={170} y={370} r={46} count={5} />
    </>
  );
};

/**
 * Место окна. wide — три окна рядом группой по центру (полоса 40/60).
 * tall — на весь экран: текущее окно крупно по центру, прошедшие уменьшаются
 * в ряд сверху — список всё равно копится.
 */
const Slot = ({
  tall,
  i,
  x,
  done,
  children,
}: {
  tall: boolean;
  i: number;
  x: number;
  done: number;
  children: React.ReactNode;
}) => {
  if (!tall) {
    return <div style={{ position: "absolute", left: x, top: PANE.y, width: PANE.w, height: PANE.h }}>{children}</div>;
  }
  const big = { x: 472, y: 600, s: 1.45 };
  const thumb = { x: 472 + (i - 0.5) * 200, y: 150, s: 0.58 };
  const cx = big.x + (thumb.x - big.x) * done;
  const cy = big.y + (thumb.y - big.y) * done;
  const sc = big.s + (thumb.s - big.s) * done;
  return (
    <div style={{ position: "absolute", left: cx - PANE.w / 2, top: cy - PANE.h / 2, width: PANE.w, height: PANE.h, scale: String(sc) }}>
      {children}
    </div>
  );
};

export const HabitsScene = ({ layout = "wide" }: { layout?: "wide" | "tall" }) => {
  const frame = useCurrentFrame();
  const tall = layout === "tall";
  const focus = (next: number) => (frame < next ? 1 : at(frame, next, next + 12, 1, tall ? 0.8 : 0.55));
  const done = (next: number) => at(frame, next, next + 16);
  // Окна держатся группой по центру: пришло новое — группа раздвигается.
  const count = 1 + at(frame, P2, P2 + 14) + at(frame, P3, P3 + 14);
  const paneX = (i: number) => 472 - (count * STEP - 18) / 2 + i * STEP;
  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sequence from={REEL} durationInFrames={30}>
        <Audio src={staticFile("soft-move.wav")} volume={0.28} />
      </Sequence>
      <Interactive.Div name="Привычка 1 • вечер у экрана" style={{ position: "absolute", inset: 0 }}>
        <Slot tall={tall} i={0} x={paneX(0)} done={done(P2)}>
          <Pane x={0} y={0} w={PANE.w} h={PANE.h} from={P1 - 10} focus={focus(P2)}>
            <Evening />
          </Pane>
        </Slot>
      </Interactive.Div>
      <Interactive.Div name="Привычка 2 • куда-то ходить" style={{ position: "absolute", inset: 0 }}>
        {frame >= P2 - 1 ? (
          <Slot tall={tall} i={1} x={paneX(1)} done={done(P3)}>
            <Pane x={0} y={0} w={PANE.w} h={PANE.h} from={P2} focus={focus(P3)}>
              <Walk />
            </Pane>
          </Slot>
        ) : null}
      </Interactive.Div>
      <Interactive.Div name="Привычка 3 • мемы и рилсы" style={{ position: "absolute", inset: 0 }}>
        {frame >= P3 - 1 ? (
          <Slot tall={tall} i={2} x={paneX(2)} done={0}>
            <Pane x={0} y={0} w={PANE.w} h={PANE.h} from={P3} focus={1}>
              <Phone />
            </Pane>
          </Slot>
        ) : null}
      </Interactive.Div>
    </div>
  );
};
