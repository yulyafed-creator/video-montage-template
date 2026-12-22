// Стиль «Ритуал» (Selesti Soul): тёмное «свечное» золото + живая природа.
// Все цвета, шрифты и тайминги рилс этого стиля берутся отсюда.

export const ritual = {
  night: "#0E0C0A",
  gold: "#C9A45C",
  goldSoft: "#E3C98F",
  cream: "#F1E8D8",
  creamSoft: "rgba(241,232,216,.82)",
  moss: "#46553A",
  shadow: "rgba(0,0,0,.65)",
} as const;

export const fonts = {
  title: "RitualPlay, Georgia, serif",
  script: "RitualScript, cursive",
  sans: "RitualSans, Arial, sans-serif",
} as const;

/** Безопасная зона 1080×1920 из MONTAGE_RULES.md: ниже NOTCH_Y — только левее NOTCH_X. */
export const safe = {
  left: 72,
  right: 1016,
  top: 234,
  bottom: 1600,
  notchY: 1348,
  notchX: 862,
} as const;

/** Поля текста внутри безопасной зоны. */
export const pad = { x: 96, top: 620 } as const;

/** Общий грейд: сток, каталог и фотосессия выглядят одним миром. */
export const grade = "saturate(.85) contrast(1.06) brightness(.78) sepia(.18)";
export const gradeSoft =
  "saturate(.9) contrast(1.04) brightness(.86) sepia(.12)";

export const FPS = 30;
export const W = 1080;
export const H = 1920;

/** Длительность доли такта в кадрах. */
export const beat = (bpm: number) => (60 / bpm) * FPS;

/** Светлый «журнальный» стиль (утверждён 20–21.12.2026): посты, карусели и светлые рилс. */
export const light = {
  cream: "#F5F0E9",
  sand: "#E9E1D5",
  ink: "#2B2622",
  mute: "#6E655C",
  gold: "#A88A5A",
  panel: "rgba(245,240,233,.94)",
} as const;

/** Видео с телефона в светлых рилс: только общая мягкая коррекция, без масок. */
export const lightGrade = "brightness(1.03) contrast(1.02) saturate(.98)";
