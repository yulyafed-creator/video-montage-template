import { Interactive, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Audio } from "@remotion/media";
import { at, beat, css, drift, enter } from "../../scenes/motion";
import { accent, palette, radius, shadow } from "../../scenes/tokens";
import { Emoji } from "../../scenes/chips";
import { cloudPath, Pane } from "./kit";

// «И это важная принципиальная разница — скучать по конкретному человеку и
// скучать по фантазии.»
//
// Две большие половины: реальность и фантазия. Слева — на столе настоящее
// фото пары, матовое, без искр и разорванное пополам: с этим человеком было
// больно. Справа — облако с теми же картинками будущего, что светились в
// прошлой сцене.
// На «разница» между ними прочерчивается граница со знаком «≠». Дальше свет
// идёт за речью: на «по конкретному человеку» его половина фото поднимается,
// оживает в цвете и берётся в рамку; на «по фантазии» — правая половина, и
// картинки в облаке по очереди вздрагивают.
//
// Холст 944×465, кадры от начала сцены (30 к/с, 28,70–34,50 с ролика).

const LEFT_IN = -10;
const RIGHT_IN = -4;
const DIVIDE = 47; // «разница»
const PERSON = 96; // «по конкретному человеку»
const FANTASY = 142; // «по фантазии»

const SIDE = { w: 410, h: 430, y: 18 };

/** Ширина рваного края по высоте фото, в долях ширины. */
const TEAR = [0.52, 0.46, 0.55, 0.47, 0.54, 0.45, 0.53, 0.48, 0.51];
const tearPoints = (side: "left" | "right") => {
  const edge = TEAR.map((x, i) => `${x * 100}% ${(i / (TEAR.length - 1)) * 100}%`);
  return side === "left"
    ? `polygon(0% 0%, ${edge.join(", ")}, 0% 100%)`
    : `polygon(${edge.join(", ")}, 100% 100%, 100% 0%)`;
};

/**
 * Настоящее фото пары, разорванное пополам: «с ним было плохо». Слева автор,
 * справа он. На «по конкретному человеку» его половина поднимается, оживает в
 * цвете и получает рамку акцента — речь именно о нём.
 */
const TornPhoto = ({ lift, from }: { lift: number; from: number }) => {
  const frame = useCurrentFrame();
  const come = enter(frame, from + 4, 16);
  const gap = 10 + lift * 10;
  const half = (side: "left" | "right") => {
    const him = side === "right";
    const up = him ? lift : 0;
    return (
      <div
        style={{
          position: "absolute",
          inset: 0,
          clipPath: tearPoints(side),
          translate: `${him ? gap : -gap}px ${-up * 18}px`,
          rotate: `${him ? 4 + up * 2 : -5}deg`,
          scale: String(1 + up * 0.06),
          filter: `grayscale(${him ? 0.7 - up * 0.7 : 0.7}) brightness(${him ? 0.85 + up * 0.15 : 0.8})`,
        }}
      >
        <div style={{ position: "absolute", inset: 0, borderRadius: 6, background: "#e7dcc9", padding: 12, paddingBottom: 40 }}>
          <div style={{ position: "relative", width: "100%", height: "100%", borderRadius: 3, overflow: "hidden", background: "linear-gradient(180deg,#8c8a86,#5d5650 70%,#40372F)" }}>
            <div style={{ position: "absolute", left: 12, top: 52 }}>
              <Emoji name="bust_in_silhouette" size={96} />
            </div>
            <div style={{ position: "absolute", right: 8, top: 36 }}>
              <Emoji name="bust_in_silhouette" size={112} />
            </div>
          </div>
        </div>
      </div>
    );
  };
  return (
    <div style={{ position: "absolute", left: 85, top: 60, width: 240, height: 290, ...css(come), rotate: `${-2 + come.rotate}deg` }}>
      {half("left")}
      {half("right")}
      {/* Рамка вокруг его половины — «конкретный человек». */}
      <div
        style={{
          position: "absolute",
          left: "50%",
          top: -8,
          width: "56%",
          height: "108%",
          translate: `${gap}px ${-lift * 18}px`,
          rotate: `${6}deg`,
          borderRadius: 10,
          border: `3px solid ${accent}`,
          opacity: lift,
          boxShadow: `0 0 24px ${accent}66`,
        }}
      />
    </div>
  );
};

export const DifferenceScene = ({ layout = "wide" }: { layout?: "wide" | "tall" }) => {
  const frame = useCurrentFrame();
  // wide — половины рядом (полоса 40/60); tall — одна над другой (на весь экран).
  const tall = layout === "tall";
  const left = tall ? { x: 267, y: 20 } : { x: 22, y: SIDE.y };
  const right = tall ? { x: 267, y: 550 } : { x: 512, y: SIDE.y };
  const mid = tall ? { x: 472, y: 515 } : { x: 472, y: 233 };
  const c = palette(false);
  const divide = at(frame, DIVIDE, DIVIDE + 16);
  const sign = enter(frame, DIVIDE + 6, 14);
  const leftFocus = frame < PERSON ? 0.8 : frame < FANTASY ? at(frame, PERSON, PERSON + 10, 0.8, 1) : at(frame, FANTASY, FANTASY + 10, 1, 0.4);
  const rightFocus = frame < PERSON ? 0.8 : frame < FANTASY ? at(frame, PERSON, PERSON + 10, 0.8, 0.4) : at(frame, FANTASY, FANTASY + 10, 0.4, 1);

  return (
    <div style={{ position: "absolute", inset: 0 }}>
      <Sequence from={DIVIDE} durationInFrames={20}>
        <Audio src={staticFile("soft-tick.wav")} volume={0.4} />
      </Sequence>

      <Interactive.Div name="Слева • конкретный человек" style={{ position: "absolute", inset: 0 }}>
        <Pane x={left.x} y={left.y} style={tall ? { transform: "scale(1.08)" } : undefined} w={SIDE.w} h={SIDE.h} from={LEFT_IN} focus={leftFocus}>
          {/* Реальность: стол, на нём настоящее фото пары — матовое, без искр, разорванное. */}
          <div style={{ position: "absolute", left: 30, right: 30, top: 368, height: 4, borderRadius: 4, background: c.lineStrong }} />
          <div style={{ position: "absolute", left: 90, top: 352, width: 230, height: 22, borderRadius: "50%", background: "rgba(0,0,0,.45)", filter: "blur(8px)" }} />
          <TornPhoto lift={at(frame, PERSON, PERSON + 14)} from={LEFT_IN} />
        </Pane>
      </Interactive.Div>

      <Interactive.Div name="Справа • фантазия" style={{ position: "absolute", inset: 0 }}>
        <Pane x={right.x} y={right.y} style={tall ? { transform: "scale(1.08)" } : undefined} w={SIDE.w} h={SIDE.h} from={RIGHT_IN} focus={rightFocus}>
          <svg width={SIDE.w} height={SIDE.h} style={{ position: "absolute", inset: 0 }}>
            <g transform="translate(20 40)">
              <path d={cloudPath(370, 340)} fill={`${accent}26`} stroke={accent} strokeWidth="3" strokeDasharray="12 12" strokeDashoffset={-frame * 0.7} />
            </g>
          </svg>
          {[
            { name: "wedding", x: 120, y: 120 },
            { name: "person_with_veil", x: 230, y: 110 },
            { name: "baby", x: 110, y: 230 },
            { name: "globe_showing_europe_africa", x: 230, y: 226 },
          ].map((item, i) => (
            <div
              key={item.name}
              style={{
                position: "absolute",
                left: item.x - 10,
                top: item.y - 10,
                translate: `0px ${drift(frame, 80, 5, i * 0.25)}px`,
                scale: String(beat(frame, FANTASY + 4 + i * 4, 14, 0.18)),
              }}
            >
              <Emoji name={item.name} size={84} />
            </div>
          ))}
          {[
            [70, 70],
            [330, 90],
            [320, 330],
          ].map(([x, y], i) => (
            <div key={i} style={{ position: "absolute", left: x, top: y, opacity: 0.4 + 0.6 * Math.abs(Math.sin(frame / 12 + i)) }}>
              <Emoji name="sparkles" size={34} />
            </div>
          ))}
        </Pane>
      </Interactive.Div>

      <Interactive.Div name="Граница • разница" style={{ position: "absolute", inset: 0 }}>
        {tall ? (
          <div style={{ position: "absolute", top: mid.y - 2, left: 267 + (SIDE.w * (1 - divide)) / 2, height: 4, width: SIDE.w * divide, borderRadius: 4, background: accent, opacity: 0.8 }} />
        ) : (
          <div style={{ position: "absolute", left: 470, top: SIDE.y + (SIDE.h * (1 - divide)) / 2, width: 4, height: SIDE.h * divide, borderRadius: 4, background: accent, opacity: 0.8 }} />
        )}
        <div
          style={{
            position: "absolute",
            left: mid.x - 46,
            top: mid.y - 46,
            width: 92,
            height: 92,
            borderRadius: radius.round,
            background: c.surfaceSolid,
            border: `3px solid ${accent}`,
            boxShadow: shadow.raised,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            color: accent,
            fontFamily: "Tahoma, Inter, sans-serif",
            fontSize: 62,
            lineHeight: 1,
            ...css(sign),
            scale: String(sign.scale * beat(frame, DIVIDE + 20, 14, 0.14)),
          }}
        >
          ≠
        </div>
      </Interactive.Div>
    </div>
  );
};
