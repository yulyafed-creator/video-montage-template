import { Img, interpolate, spring, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Плавающий заголовок из объёмных «плюшевых» букв за головой автора (23.12.2026, по референсу).
// Картинки букв готовит scripts/plush-letters.py: каждая в 29 поворотах (-14..14°).
// Буквы вылетают из-за головы по одной, каждая качается в своём ритме, слово медленно растёт.

const PAD = 0.2; // поле вокруг буквы в картинке, доля высоты

export const PlushTitle = ({ dir, sizes, size, cx, cy, from, to, gapAfter = [], step = 0.055, early = 0, k = 1 }: {
  /** общий масштаб слова */
  k?: number;
  dir: string;
  /** размеры картинок из sizes.json */
  sizes: number[][];
  /** высота буквы, с которой их готовили */
  size: number;
  cx: number;
  cy: number;
  from: number;
  to: number;
  /** после каких букв пробел */
  gapAfter?: number[];
  step?: number;
  /** на сколько секунд вылет начался раньше появления (для первого кадра ролика) */
  early?: number;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  if (t < from || t >= to) return null;
  const gap = size * 0.085; // буквы толще контура шрифта, без зазора слипаются
  const widths = sizes.map(([w]) => w - 2 * PAD * size);
  const total = widths.reduce((a, b) => a + b, 0) + gap * (sizes.length - 1) + gapAfter.length * size * 0.3;
  const grow = interpolate(t, [from, to], [1, 1.05]);
  let x = -total / 2;
  return (
    <div style={{ position: "absolute", left: cx, top: cy, scale: String(grow * k) }}>
      {sizes.map(([w, h], i) => {
        const left = x;
        x += widths[i] + gap + (gapAfter.includes(i) ? size * 0.3 : 0);
        const mid = left + widths[i] / 2;
        const s = spring({ frame: (t - from + early - i * step) * fps, fps, config: { damping: 11, stiffness: 120 } });
        const out = interpolate(t, [to - 0.34 + i * 0.012, to - 0.05 + i * 0.012], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }) ** 2;
        const ph = i * 1.9;
        const yaw = 11 * Math.sin(t * 1.9 + ph);
        const turn = Math.max(0, Math.min(28, Math.round(14 + yaw + (1 - s) * 14)));
        const bob = 8 * Math.sin(t * 2.3 + ph * 1.3);
        return (
          <Img
            key={i}
            src={staticFile(`${dir}/${String(i).padStart(2, "0")}-${String(turn).padStart(2, "0")}.png`)}
            style={{
              position: "absolute",
              left: mid - w / 2 + -mid * (1 - s) * 0.8 + mid * out * 0.25,
              top: -h / 2 + bob + (1 - s) * 330 + out * 300,
              width: w,
              height: h,
              maxWidth: "none",
              scale: String((0.25 + 0.75 * s) * (1 - 0.6 * out)),
              rotate: `${3.2 * Math.sin(t * 1.6 + ph * 0.8) + (1 - s) * (i % 2 ? 50 : -50)}deg`,
              filter: "drop-shadow(0 16px 22px rgba(0,0,0,.55))",
            }}
          />
        );
      })}
    </div>
  );
};
