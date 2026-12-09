import { useCurrentFrame } from "remotion";
import { MOTIVATION as M } from "../motivation/preset";

// «Киношное» оформление роликов с камерой. Палитра утверждена автором
// 9.12.2026 по её референсам (тёмная тёплая гамма: коричневые тени, тёплая
// кожа, приглушённая зелень) — вариант «между ними» из трёх показанных.
// Цвет — на камере (CINEMATIC_GRADE) и тёплый тон поверх неё (CinematicOverlay,
// под субтитрами и хуком). Стиль «Мотивация» сохраняет свои числа в preset.ts.

export const CINEMATIC_GRADE = "brightness(0.83) contrast(1.2) saturate(0.85) sepia(0.16) hue-rotate(-3deg)";

/** Тёплый тон, виньетка и плёночное зерно поверх кадра (под субтитрами). */
export const CinematicOverlay = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: "rgba(80,45,30,.22)", mixBlendMode: "soft-light" }} />
      <div style={{ position: "absolute", inset: 0, background: "radial-gradient(ellipse 80% 65% at 50% 45%, transparent 48%, rgba(12,12,10,.6))" }} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0, opacity: M.grain.opacity, mixBlendMode: "overlay" }}>
        <filter id="cinematic-grain">
          <feTurbulence type="fractalNoise" baseFrequency={M.grain.frequency} numOctaves="2" seed={frame % 24} />
          <feColorMatrix type="saturate" values="0" />
        </filter>
        <rect width="1080" height="1920" filter="url(#cinematic-grain)" />
      </svg>
    </div>
  );
};
