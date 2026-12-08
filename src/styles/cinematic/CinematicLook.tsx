import { useCurrentFrame } from "remotion";
import { MOTIVATION as M } from "../motivation/preset";

// «Киношное» оформление для обычного ролика с камерой: те же согласованные с
// автором числа, что в стиле «Мотивация» (preset.ts), — цвет камеры, мягкая
// виньетка и едва заметное зерно. Включается флагом импорта --cinematic.
// Цвет — только на камере: графика сцен остаётся в цветах бренда.

export const CINEMATIC_GRADE = M.grade;

/** Виньетка и плёночное зерно поверх кадра (под субтитрами). */
export const CinematicOverlay = () => {
  const frame = useCurrentFrame();
  return (
    <div style={{ position: "absolute", inset: 0, pointerEvents: "none" }}>
      <div style={{ position: "absolute", inset: 0, background: M.vignette }} />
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
