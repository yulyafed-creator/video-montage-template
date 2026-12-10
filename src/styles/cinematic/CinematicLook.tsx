// «Киношное» оформление роликов с камерой. Автор 10.12.2026: без тёплой
// тонировки, только «чуть контраста, чуть затемнения» — естественные цвета.
// Контраст/яркость — на камере (CINEMATIC_GRADE), мягкая виньетка поверх
// (CinematicOverlay, под субтитрами и хуком). «Мотивация» — свои числа в preset.ts.

export const CINEMATIC_GRADE = "brightness(0.9) contrast(1.12)";

/** Мягкая виньетка поверх кадра (под субтитрами). */
export const CinematicOverlay = () => (
  <div
    style={{
      position: "absolute",
      inset: 0,
      pointerEvents: "none",
      background: "radial-gradient(ellipse 80% 65% at 50% 45%, transparent 55%, rgba(0,0,0,.35))",
    }}
  />
);
