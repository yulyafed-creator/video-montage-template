import { Interactive, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { at, beat, css, drift, enter, spin } from "../../scenes/motion";
import { accent, palette, radius, shadow } from "../../scenes/tokens";
import { Emoji } from "../../scenes/chips";
import { Strike } from "../../scenes/status";
import { Thread } from "./kit";

// «Ты можешь скучать не по самому человеку как таковому, а по привычкам.»
//
// Слева направо, как читается фраза. Сердце тянет нить к человеку. На
// «человеку» он зачёркивается и отступает назад, на «привычкам» нить дугой
// перекидывается через него на карточку привычек: кольцо повтора крутится
// вокруг трёх предметов, которые сейчас назовут.
//
// Холст 944×465, кадры от начала сцены (30 к/с, 6,55–10,10 с ролика).

const HEART_IN = -12; // сердце в кадре с первого кадра
const PERSON_IN = 6;
const THREAD = 18; // «скучать»
const STRIKE = 49; // «человеку»
const STEP_BACK = 58; // «как таковому»
const HABITS_IN = 78; // «а по привычкам»
const REROUTE = 82;

// Две раскладки: wide — полоса 944×465 над камерой (40/60), tall — холст
// 944×1000 на весь экран (стиль 2): та же история сверху вниз.
const WIDE = { heart: { x: 110, y: 232 }, person: { x: 440, y: 232 }, habits: { x: 770, y: 232 } };
const TALL = { heart: { x: 472, y: 120 }, person: { x: 472, y: 450 }, habits: { x: 472, y: 800 } };

export const MissHabitsScene = ({ layout = "wide" }: { layout?: "wide" | "tall" }) => {
  const tall = layout === "tall";
  const { heart: HEART, person: PERSON, habits: HABITS } = tall ? TALL : WIDE;
  const frame = useCurrentFrame();
  const c = palette(false);

  const heart = enter(frame, HEART_IN, 16);
  const person = enter(frame, PERSON_IN, 16);
  const thread = at(frame, THREAD, THREAD + 16);
  const back = at(frame, STEP_BACK, STEP_BACK + 20);
  const habits = enter(frame, HABITS_IN, 18);
  const reroute = at(frame, REROUTE, REROUTE + 18);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sequence from={STRIKE} durationInFrames={20}>
        <Audio src={staticFile("soft-tick.wav")} volume={0.4} />
      </Sequence>

      <Interactive.Div name="Нить «скучать по»" style={{ position: "absolute", inset: 0 }}>
        <svg width="944" height={tall ? 1000 : 465} style={{ position: "absolute", inset: 0 }}>
          <Thread
            d={
              tall
                ? `M ${HEART.x} ${HEART.y + 75} C ${HEART.x + 30} ${HEART.y + 140}, ${PERSON.x - 30} ${PERSON.y - 180}, ${PERSON.x} ${PERSON.y - 118}`
                : `M ${HEART.x + 70} ${HEART.y} C ${HEART.x + 160} ${HEART.y - 40}, ${PERSON.x - 190} ${PERSON.y + 40}, ${PERSON.x - 115} ${PERSON.y}`
            }
            draw={thread}
            opacity={1 - back * 0.85}
          />
          {/* Нить перекидывается дугой поверх человека — к привычкам. */}
          <Thread
            d={
              tall
                ? `M ${HEART.x + 60} ${HEART.y + 40} C ${HEART.x + 400} ${HEART.y + 200}, ${HABITS.x + 360} ${HABITS.y - 320}, ${HABITS.x + 60} ${HABITS.y - 150}`
                : `M ${HEART.x + 70} ${HEART.y - 20} C ${HEART.x + 220} ${HEART.y - 250}, ${HABITS.x - 260} ${HABITS.y - 250}, ${HABITS.x - 150} ${HABITS.y - 40}`
            }
            draw={reroute}
          />
        </svg>
      </Interactive.Div>

      <Interactive.Div
        name="Сердце • скучаю"
        style={{
          position: "absolute",
          left: HEART.x - 70,
          top: HEART.y - 70,
          ...css(heart),
          scale: String(heart.scale * beat(frame, THREAD, 14, 0.12) * beat(frame, REROUTE + 16, 14, 0.16)),
          translate: `0px ${drift(frame, 90, 4)}px`,
        }}
      >
        <Emoji name="red_heart" size={140} />
      </Interactive.Div>

      <Interactive.Div
        name="Человек • зачёркивается и отступает"
        style={{
          position: "absolute",
          left: PERSON.x - 115,
          top: PERSON.y - 115,
          ...css(person),
          scale: String(person.scale * (1 - back * 0.28)),
          // Отступает назад: в полосе — вниз, на весь экран — влево, из-под дуги нити.
          translate: tall ? `${back * -230}px 0px` : `0px ${back * 70}px`,
          opacity: person.opacity * (1 - back * 0.5),
        }}
      >
        <Strike at={STRIKE}>
          <div
            style={{
              width: 230,
              height: 230,
              borderRadius: radius.round,
              background: c.surfaceSolid,
              border: `1px solid ${c.lineStrong}`,
              boxShadow: shadow.raised,
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <Emoji name="bust_in_silhouette" size={150} />
          </div>
        </Strike>
      </Interactive.Div>

      {/* Привычки: кольцо повтора вокруг трёх предметов. */}
      <Interactive.Div
        name="Привычки • повтор"
        style={{
          position: "absolute",
          left: HABITS.x - 160,
          top: HABITS.y - 160,
          width: 320,
          height: 320,
          ...css(habits),
          scale: String(habits.scale * beat(frame, REROUTE + 16, 16, 0.08)),
          translate: `0px ${drift(frame, 110, 4)}px`,
        }}
      >
        <div
          style={{
            position: "absolute",
            inset: 20,
            borderRadius: radius.round,
            background: c.surfaceSolid,
            border: `1px solid ${accent}66`,
            boxShadow: shadow.raised,
          }}
        />
        <svg width="320" height="320" style={{ position: "absolute", inset: 0, rotate: `${spin(frame, 120)}deg` }}>
          <circle cx="160" cy="160" r="150" fill="none" stroke={accent} strokeWidth="4" strokeDasharray="40 22" strokeLinecap="round" />
          <path d="M 300 150 l 14 22 l -26 0 z" fill={accent} />
        </svg>
        {[
          { name: "television", x: 160, y: 108 },
          { name: "footprints", x: 104, y: 205 },
          { name: "mobile_phone", x: 216, y: 205 },
        ].map((item, i) => {
          const s = enter(frame, HABITS_IN + 8 + i * 5, 14);
          return (
            <div key={item.name} style={{ position: "absolute", left: item.x - 44, top: item.y - 44, ...css(s), translate: `0px ${drift(frame, 70, 3, i * 0.3)}px` }}>
              <Emoji name={item.name} size={88} />
            </div>
          );
        })}
      </Interactive.Div>
    </div>
  );
};
