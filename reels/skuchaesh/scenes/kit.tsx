import React from "react";
import { useCurrentFrame } from "remotion";
import { arrive, at } from "../../scenes/motion";
import { accent, palette, radius, shadow } from "../../scenes/tokens";

// Общие детали сцен ролика «скучаешь по человеку».
// Холст сцены 944×465: широкая полоса над камерой в компоновке 40/60.

export const W = 944;
export const H = 465;

/** Карточка-окно: приходит из расфокуса, подсвечивается, пока о ней говорят. */
export const Pane = ({
  x,
  y,
  w,
  h,
  from,
  focus = 1,
  children,
  name,
  style,
}: {
  x: number;
  y: number;
  w: number;
  h: number;
  from: number;
  focus?: number;
  children?: React.ReactNode;
  name?: string;
  style?: React.CSSProperties;
}) => {
  const frame = useCurrentFrame();
  const c = palette(false);
  const come = arrive(frame, from, 12);
  return (
    <div
      data-name={name}
      style={{
        position: "absolute",
        left: x,
        top: y,
        width: w,
        height: h,
        borderRadius: radius.panel,
        background: c.surfaceSolid,
        border: `${focus > 0.6 ? 2 : 1}px solid ${focus > 0.6 ? `${accent}aa` : c.line}`,
        boxShadow: shadow.raised,
        overflow: "hidden",
        opacity: come.opacity * (0.45 + 0.55 * focus),
        filter: come.filter === "none" ? `saturate(${0.4 + 0.6 * focus})` : come.filter,
        scale: String(come.scale * (0.96 + 0.04 * focus)),
        ...style,
      }}
    >
      {children}
    </div>
  );
};

/** Облако мысли одним контуром. */
export const cloudPath = (w: number, h: number) => {
  const r = h * 0.3;
  return [
    `M ${w * 0.12} ${h * 0.8}`,
    `A ${r * 0.8} ${r * 0.8} 0 0 1 ${w * 0.08} ${h * 0.4}`,
    `A ${r * 1.0} ${r * 1.0} 0 0 1 ${w * 0.3} ${h * 0.12}`,
    `A ${r * 1.3} ${r * 1.1} 0 0 1 ${w * 0.62} ${h * 0.1}`,
    `A ${r * 1.1} ${r * 1.0} 0 0 1 ${w * 0.92} ${h * 0.36}`,
    `A ${r * 0.85} ${r * 0.85} 0 0 1 ${w * 0.86} ${h * 0.82}`,
    `A ${r * 2.4} ${r * 0.7} 0 0 1 ${w * 0.12} ${h * 0.8}`,
    "Z",
  ].join(" ");
};

/** Нить «скучать по»: прорисовывается от сердца к предмету. */
export const Thread = ({
  d,
  draw,
  opacity = 1,
  length = 900,
}: {
  d: string;
  draw: number;
  opacity?: number;
  length?: number;
}) => (
  <path
    d={d}
    fill="none"
    stroke={accent}
    strokeWidth="4"
    strokeLinecap="round"
    strokeDasharray={length}
    strokeDashoffset={length * (1 - draw)}
    opacity={opacity}
  />
);

/** Искры вокруг объекта: короткая вспышка на слове, потом тают. */
export const Sparks = ({ from, x, y, r = 70, count = 6 }: { from: number; x: number; y: number; r?: number; count?: number }) => {
  const frame = useCurrentFrame();
  const t = at(frame, from, from + 22);
  if (t <= 0 || t >= 1) return null;
  return (
    <>
      {Array.from({ length: count }).map((_, i) => {
        const a = (i / count) * Math.PI * 2 + 0.4;
        return (
          <div
            key={i}
            style={{
              position: "absolute",
              left: x + Math.cos(a) * r * t - 4,
              top: y + Math.sin(a) * r * t - 4,
              width: 8,
              height: 8,
              borderRadius: 8,
              background: accent,
              opacity: 1 - t,
            }}
          />
        );
      })}
    </>
  );
};
