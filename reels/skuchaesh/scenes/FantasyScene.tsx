import React from "react";
import { Interactive, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { at, beat, css, drift, enter, pushIn } from "../../scenes/motion";
import { accent } from "../../scenes/tokens";
import { Emoji } from "../../scenes/chips";
import { cloudPath, Sparks, Thread } from "./kit";

// «Так что ты можешь скучать по тому будущему, которое ты себе
// нафантазировала: как ты выходишь замуж, как ты стоишь в белом платье, как вы
// рожаете очень много детей и в принципе колесите по всему миру, да?»
//
// Сердце слева тянет нить вперёд — к будущему. На «будущему» появляется
// пунктирный контур облака, на «нафантазировала» оно наполняется светом и в
// нём проступают четыре пустые рамки — место для картинок. Дальше каждая рамка
// заполняется на своём слове, как фото, которое проявляется:
//   замуж — часовня и кольцо; белое платье — невеста с букетом;
//   дети — малыш, потом ещё и ещё, бутылочка и мишка («очень много»);
//   колесите по миру — земля, самолёт облетает её, рядом чемодан.
// Это фантазия, поэтому всё в облаке и в тёплом свете, без «настоящих» фото.
//
// Холст 944×465, кадры от начала сцены (30 к/с, 17,45–28,70 с ролика).

const HEART_IN = -12;
const THREAD = 22; // «скучать»
const OUTLINE = 47; // «будущему»
const FILL = 86; // «нафантазировала»
const SLOTS = 96;
const WED = 135; // «замуж»
const DRESS = 163; // «в белом платье»
const BABY = 207; // «рожаете»
const MANY = 225; // «очень много детей»
const WORLD = 273; // «колесите»
const YES = 305; // «да?»

const CLOUD = { x: 140, y: 6, w: 770, h: 452 };
const PHOTO = { w: 158, h: 196 };
const photoX = (i: number) => CLOUD.x + 80 + i * (PHOTO.w + 14);
const PHOTO_Y = CLOUD.y + 138;
const TILT = [-4, 3, -2, 4];

// Раскладка на весь экран (холст 944×1000): облако крупнее, фото сеткой 2×2.
const CLOUD_TALL = { x: 22, y: 170, w: 900, h: 810 };
const TALL_SCALE = 1.4;
const tallCentre = (i: number) => ({ x: 472 + (i % 2 === 0 ? -135 : 135), y: 575 + (i < 2 ? -160 : 160) });

/** Центр фото и его масштаб в выбранной раскладке. */
const photoAt = (i: number, tall: boolean) =>
  tall
    ? { ...tallCentre(i), scale: TALL_SCALE }
    : { x: photoX(i) + PHOTO.w / 2, y: PHOTO_Y + PHOTO.h / 2, scale: 1 };

/** Рамка-полароид: пустой пунктир, потом проявляется картинка. */
const Photo = ({ i, at: show, sky, tall, children }: { i: number; at: number; sky: string; tall: boolean; children: React.ReactNode }) => {
  const frame = useCurrentFrame();
  const place = photoAt(i, tall);
  const slot = at(frame, SLOTS + i * 5, SLOTS + i * 5 + 12);
  const dev = at(frame, show, show + 18);
  return (
    <div
      style={{
        position: "absolute",
        left: place.x - PHOTO.w / 2,
        top: place.y - PHOTO.h / 2,
        width: PHOTO.w,
        height: PHOTO.h,
        rotate: `${TILT[i] * dev}deg`,
        scale: String(place.scale * (0.9 + 0.1 * slot) * beat(frame, show + 10, 16, 0.08) * beat(frame, YES, 16, 0.05)),
        opacity: slot,
        translate: `0px ${drift(frame, 110, 3, i * 0.25)}px`,
      }}
    >
      {/* Пустая рамка-место. */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 10, border: "2px dashed rgba(192,161,123,.6)", opacity: 1 - dev }} />
      {/* Проявленное фото. */}
      <div style={{ position: "absolute", inset: 0, borderRadius: 8, background: "#f3ece1", boxShadow: "0 14px 30px rgba(0,0,0,.45)", opacity: dev, padding: 10, paddingBottom: 34 }}>
        <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 4, overflow: "hidden", background: sky, filter: `brightness(${0.6 + 0.4 * dev}) saturate(${dev})` }}>{children}</div>
      </div>
    </div>
  );
};

const At = ({ x, y, from, children, len = 14 }: { x: number; y: number; from: number; children: React.ReactNode; len?: number }) => {
  const frame = useCurrentFrame();
  const s = enter(frame, from, len);
  return <div style={{ position: "absolute", left: x, top: y, ...css(s) }}>{children}</div>;
};

export const FantasyScene = ({ layout = "wide" }: { layout?: "wide" | "tall" }) => {
  const frame = useCurrentFrame();
  const tall = layout === "tall";
  const cloud = tall ? CLOUD_TALL : CLOUD;
  const heart = enter(frame, HEART_IN, 16);
  const thread = at(frame, THREAD, OUTLINE + 6);
  const outline = at(frame, OUTLINE, OUTLINE + 22);
  const fill = at(frame, FILL, FILL + 24);
  const orbit = (frame - WORLD) / 26;

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sequence from={FILL} durationInFrames={40}>
        <Audio src={staticFile("soft-move.wav")} volume={0.3} />
      </Sequence>

      <Interactive.Div name="Нить к будущему" style={{ position: "absolute", inset: 0 }}>
        <svg width="944" height={tall ? 1000 : 465} style={{ position: "absolute", inset: 0 }}>
          <Thread
            d={tall ? `M 472 150 C 500 170, 440 190, 472 ${cloud.y + 40}` : `M 120 232 C 170 232, 150 300, ${CLOUD.x + 40} ${CLOUD.y + CLOUD.h * 0.66}`}
            draw={thread}
            opacity={1 - fill * 0.4}
            length={300}
          />
        </svg>
      </Interactive.Div>

      <Interactive.Div
        name="Сердце • скучаю"
        style={{
          position: "absolute",
          left: tall ? 402 : at(frame, THREAD, OUTLINE, 402, 20),
          top: tall ? at(frame, THREAD, OUTLINE, 400, 8) : 162,
          ...css(heart),
          scale: String(heart.scale * at(frame, THREAD, OUTLINE, 1.3, 0.85)),
          translate: `0px ${drift(frame, 90, 4)}px`,
        }}
      >
        <Emoji name="red_heart" size={140} />
      </Interactive.Div>

      <Interactive.Div
        name="Облако фантазии"
        style={{
          position: "absolute",
          left: cloud.x,
          top: cloud.y,
          width: cloud.w,
          height: cloud.h,
          opacity: outline,
          scale: String((0.9 + 0.1 * outline) * pushIn(frame, FILL, 250, 0.03)),
        }}
      >
        <svg width={cloud.w} height={cloud.h} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <defs>
            <radialGradient id="fantasy-glow" cx="50%" cy="50%" r="60%">
              <stop offset="0%" stopColor={accent} stopOpacity={0.34} />
              <stop offset="100%" stopColor={accent} stopOpacity={0.06} />
            </radialGradient>
          </defs>
          <path d={cloudPath(cloud.w, cloud.h)} fill="url(#fantasy-glow)" opacity={fill} />
          <path
            d={cloudPath(cloud.w, cloud.h)}
            fill="none"
            stroke={accent}
            strokeOpacity={0.6 + 0.4 * fill}
            strokeWidth="4"
            strokeDasharray={fill > 0.5 ? undefined : "12 14"}
            strokeDashoffset={-frame * 0.6}
          />
        </svg>
      </Interactive.Div>

      {/* Мерцающие искры — фантазия «оживает». */}
      {(tall
        ? [
            [150, 250],
            [760, 240],
            [860, 560],
            [90, 700],
            [700, 900],
          ]
        : [
            [300, 70],
            [520, 50],
            [760, 90],
            [860, 300],
            [250, 390],
          ]
      ).map(([x, y], i) => (
        <div key={i} style={{ position: "absolute", left: x, top: y, opacity: fill * (0.35 + 0.65 * Math.abs(Math.sin(frame / 14 + i))), scale: String(0.7 + 0.3 * Math.abs(Math.sin(frame / 14 + i))) }}>
          <Emoji name="sparkles" size={40} />
        </div>
      ))}

      <Interactive.Div name="Фото 1 • замуж" style={{ position: "absolute", inset: 0 }}>
        <Photo tall={tall} i={0} at={WED} sky="linear-gradient(180deg,#e7cfa8,#c0a17b)">
          <At x={30} y={20} from={WED}>
            <Emoji name="wedding" size={80} />
          </At>
          <At x={6} y={84} from={WED + 8}>
            <Emoji name="ring" size={50} />
          </At>
        </Photo>
        <Sparks from={WED + 8} x={photoAt(0, tall).x} y={photoAt(0, tall).y} r={tall ? 130 : 90} />
      </Interactive.Div>

      <Interactive.Div name="Фото 2 • белое платье" style={{ position: "absolute", inset: 0 }}>
        <Photo tall={tall} i={1} at={DRESS} sky="linear-gradient(180deg,#f3ece1,#d9c2a3)">
          <At x={22} y={18} from={DRESS}>
            <Emoji name="person_with_veil" size={92} />
          </At>
          <At x={74} y={86} from={DRESS + 8}>
            <Emoji name="bouquet" size={48} />
          </At>
        </Photo>
      </Interactive.Div>

      <Interactive.Div name="Фото 3 • очень много детей" style={{ position: "absolute", inset: 0 }}>
        <Photo tall={tall} i={2} at={BABY} sky="linear-gradient(180deg,#d9c2a3,#a8b39a)">
          <At x={36} y={28} from={BABY}>
            <Emoji name="baby" size={66} />
          </At>
          {[
            [2, 86],
            [52, 92],
            [96, 70],
          ].map(([x, y], i) => (
            <At key={i} x={x} y={y} from={MANY + i * 4} len={10}>
              <Emoji name="baby" size={42} />
            </At>
          ))}
          <At x={96} y={14} from={MANY + 14}>
            <Emoji name="teddy_bear" size={36} />
          </At>
          <At x={4} y={20} from={MANY + 18}>
            <Emoji name="baby_bottle" size={32} />
          </At>
        </Photo>
      </Interactive.Div>

      <Interactive.Div name="Фото 4 • по всему миру" style={{ position: "absolute", inset: 0 }}>
        <Photo tall={tall} i={3} at={WORLD} sky="linear-gradient(180deg,#5f7a8c,#c0a17b)">
          <At x={30} y={22} from={WORLD}>
            <Emoji name="globe_showing_europe_africa" size={80} />
          </At>
          {frame >= WORLD + 6 ? (
            <div
              style={{
                position: "absolute",
                left: 70 + Math.cos(orbit) * 56 - 17,
                top: 62 + Math.sin(orbit) * 40 - 17,
                rotate: `${(orbit * 180) / Math.PI + 100}deg`,
                opacity: at(frame, WORLD + 6, WORLD + 14),
              }}
            >
              <Emoji name="airplane" size={34} />
            </div>
          ) : null}
          <At x={92} y={104} from={WORLD + 14}>
            <Emoji name="luggage" size={40} />
          </At>
        </Photo>
      </Interactive.Div>
    </div>
  );
};
