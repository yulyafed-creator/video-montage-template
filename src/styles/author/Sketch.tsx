import { createContext, useContext, type ReactNode } from "react";
import { interpolate, random, useCurrentFrame } from "remotion";

// Кисть для рисованных сценок: живой белый маркер, контур «дышит» раз в 4 кадра.
export type Pt = [number, number];
export const u = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
export const io = (x: number) => x * x * (3 - 2 * x);
export const out = (x: number) => 1 - (1 - x) ** 3;
export const mix = (a: number, b: number, k: number) => a + (b - a) * k;
/** Затухающее дрожание после удара. */
export const ring = (dt: number, amp: number, freq = 30, decay = 9) => (dt < 0 ? 0 : amp * Math.exp(-dt * decay) * Math.sin(dt * freq));

const Time = createContext(0);
/** Секунды ролика. */
export const useT = () => useContext(Time);
export const Clock = ({ children }: { children: ReactNode }) => <Time.Provider value={useCurrentFrame() / 30}>{children}</Time.Provider>;

export const oval = (cx: number, cy: number, rx: number, ry = rx, from = -100, sweep = 372, n = 16): Pt[] =>
  Array.from({ length: n }, (_, i) => {
    const a = ((from + (sweep * i) / (n - 1)) * Math.PI) / 180;
    const k = 0.985 + 0.035 * (i / (n - 1));
    return [cx + rx * k * Math.cos(a), cy + ry * k * Math.sin(a)];
  });

const d = (p: Pt[], smooth: boolean) => {
  let s = `M${p[0][0].toFixed(1)} ${p[0][1].toFixed(1)}`;
  for (let i = 0; i < p.length - 1; i++) {
    const [a, b, c, e] = [p[Math.max(0, i - 1)], p[i], p[i + 1], p[Math.min(p.length - 1, i + 2)]];
    s += smooth
      ? `C${(b[0] + (c[0] - a[0]) / 6).toFixed(1)} ${(b[1] + (c[1] - a[1]) / 6).toFixed(1)} ${(c[0] - (e[0] - b[0]) / 6).toFixed(1)} ${(c[1] - (e[1] - b[1]) / 6).toFixed(1)} ${c[0].toFixed(1)} ${c[1].toFixed(1)}`
      : `L${c[0].toFixed(1)} ${c[1].toFixed(1)}`;
  }
  return s;
};

/** Штрих: k - имя для дрожания, p - насколько прорисован, from - насколько стёрт с начала. */
export const Ink = ({ k, pts, smooth = false, p = 1, from = 0, w = 7, o = 1, fill, j = 1.3 }: { k: string; pts: Pt[]; smooth?: boolean; p?: number; from?: number; w?: number; o?: number; fill?: string; j?: number }) => {
  const boil = Math.floor(useCurrentFrame() / 4) % 3;
  if (p - from <= 0.001 || o <= 0) return null;
  const q = pts.map(([x, y], i) => [x + (random(`${k}x${i}${boil}`) - 0.5) * 2 * j, y + (random(`${k}y${i}${boil}`) - 0.5) * 2 * j] as Pt);
  return <path d={d(q, smooth)} pathLength={1} strokeDasharray={p >= 1 && from <= 0 ? undefined : `${p - from} 3`} strokeDashoffset={-from} strokeWidth={w} opacity={o} fill={p >= 1 && fill ? fill : "none"} />;
};

/** Несколько штрихов подряд за одно движение руки. */
export const Draw = ({ k, list, p, w = 7, smooth = true }: { k: string; list: Pt[][]; p: number; w?: number; smooth?: boolean }) => (
  <>
    {list.map((pts, i) => (
      <Ink key={i} k={`${k}${i}`} pts={pts} smooth={smooth} w={w} p={u(p * list.length, i, i + 1)} />
    ))}
  </>
);

/** Сценка живёт от a до b и быстро стирается в конце. */
export const Scene = ({ a, b, children, fade = 0.15 }: { a: number; b: number; children: ReactNode; fade?: number }) => {
  const t = useT();
  if (t < a || t >= b) return null;
  return <g opacity={interpolate(t, [b - fade, b], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" })}>{children}</g>;
};

/** Непрозрачность рисунков: 50% (автор 23.12.2026: сначала 70%, потом «ещё меньше»). */
export const INK_OPACITY = 0.5;

/** Запас на приближение Инстаграма: рисунки и буквы уменьшаются вместе со съёмкой (scripts/ig-frame.sh). */
export const IG_FRAME = { position: "absolute", inset: 0, transformOrigin: "0 0", transform: `translate(${540 - 540 * (978 / 1080)}px, ${219 - 156 * (978 / 1080)}px) scale(${978 / 1080})` } as const;

export const Page = ({ children, ink = INK_OPACITY }: { children: ReactNode; ink?: number }) => (
  <svg width={1080} height={1920} viewBox="0 0 1080 1920" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0, opacity: ink, filter: "drop-shadow(0 2px 7px rgba(0,0,0,.6))" }}>
    {children}
  </svg>
);

/** Человечек: x, y - ступни, h - рост, arms и legs - размах в градусах, turn - кувырок. */
export const Man = ({ x, y, h, arms = 40, legs = 18, lean = 0, turn = 0, w = 6.5, swing = 0 }: { x: number; y: number; h: number; arms?: number; legs?: number; lean?: number; turn?: number; w?: number; swing?: number }) => {
  const r = Math.PI / 180;
  const limb = (x0: number, y0: number, len: number, deg: number): Pt => [x0 + len * Math.sin(deg * r), y0 + len * Math.cos(deg * r)];
  const [hip, neck] = [-0.42 * h, -0.74 * h];
  return (
    <g transform={`translate(${x} ${y}) rotate(${turn} 0 ${-h / 2}) skewX(${-lean})`}>
      <Ink k="mh" pts={oval(0, -0.87 * h, 0.125 * h)} smooth w={w} j={0.7} />
      <Ink k="mb" pts={[[0, neck], [0, hip]]} w={w} j={0.7} />
      <Ink k="ma" pts={[limb(0, neck + 0.05 * h, 0.32 * h, -arms - swing), [0, neck + 0.05 * h], limb(0, neck + 0.05 * h, 0.32 * h, arms - swing)]} w={w} j={0.7} />
      <Ink k="ml" pts={[limb(0, hip, 0.42 * h, -legs + swing), [0, hip], limb(0, hip, 0.42 * h, legs + swing)]} w={w} j={0.7} />
    </g>
  );
};
