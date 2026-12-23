import { random, useCurrentFrame } from "remotion";

// «История точки» (23.12.2026, по брифу автора): одна белая точка от руки, пять коротких
// законченных действий на весь ролик. Кадр остаётся за ведущей: одно действие в один момент,
// в стороне от лица и волос, после него кадр пуст. Время - секунды ролика, вставка на весь ролик.

type P = { x: number; y: number };
const FPS = 30;
const span = (t: number, a: number, b: number) => Math.min(1, Math.max(0, (t - a) / (b - a)));
const inOut = (u: number) => u * u * (3 - 2 * u);
const wob = (seed: string, frame: number, k: number) => (random(`${seed}-${Math.floor(frame / 4) % 3}`) - 0.5) * 2 * k;
const line = (pts: P[]) => pts.map((p, i) => `${i ? "L" : "M"}${p.x.toFixed(1)} ${p.y.toFixed(1)}`).join("");

/** Точка: плотный завиток маркером. p - насколько прорисована. */
const Dot = ({ at, r, p = 1, sx = 1, sy = 1, rot = 0 }: { at: P; r: number; p?: number; sx?: number; sy?: number; rot?: number }) => {
  const frame = useCurrentFrame();
  if (p <= 0) return null;
  const pts = Array.from({ length: 30 }, (_, i) => {
    const a = i * 0.55;
    const k = r * 0.68 * (i / 29) ** 0.6 * (1 + wob(`d${i}`, frame, 0.07));
    return { x: k * Math.cos(a), y: k * Math.sin(a) };
  });
  return (
    <g transform={`translate(${at.x} ${at.y}) rotate(${rot}) scale(${sx} ${sy})`}>
      <path d={line(pts)} strokeWidth={r * 0.72} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - p} />
    </g>
  );
};

/** Короткий след за движением: тоньше и прозрачнее к хвосту. */
const Trail = ({ pos, t, from, n, w }: { pos: (t: number) => P; t: number; from: number; n: number; w: number }) => (
  <>
    {Array.from({ length: n }, (_, i) => {
      const [a, b] = [t - (i + 1) / FPS, t - i / FPS];
      if (a < from) return null;
      return <path key={i} d={line([pos(a), pos((a + b) / 2), pos(b)])} strokeWidth={w * (1 - i / n)} opacity={0.75 * (1 - i / n)} />;
    })}
  </>
);

/** Прыжок по параболе: присела, оторвалась, приземлилась, погасила инерцию, исчезла. */
export const Jump = ({ t, show, go, land, hide, a, b, h, r, tail }: { t: number; show: number; go: number; land: number; hide: number; a: P; b: P; h: number; r: number; tail: number }) => {
  if (t < show || t > hide + 0.17) return null;
  const pos = (s: number): P => {
    const u = span(s, go, land);
    return { x: a.x + (b.x - a.x) * u, y: a.y + (b.y - a.y) * u - 4 * h * u * (1 - u) };
  };
  const p = Math.min(span(t, show, show + 0.2), 1 - span(t, hide, hide + 0.17));
  const crouch = inOut(span(t, go - 0.22, go - 0.04)) * (1 - span(t, go - 0.04, go));
  const after = t - land;
  const settle = after > 0 ? 0.32 * Math.exp(-after * 13) * Math.cos(after * 24) : 0;
  const squash = 0.3 * crouch + settle;
  const flying = t > go && t < land;
  const [q0, q1] = [pos(t - 0.02), pos(t + 0.02)];
  const speed = Math.hypot(q1.x - q0.x, q1.y - q0.y) / 0.04;
  const stretch = flying ? Math.min(0.22, speed / 6000) : 0;
  const at = pos(t);
  return (
    <>
      {t > go ? <Trail pos={pos} t={Math.min(t, land + 0)} from={Math.max(go, go + (t - land) * 6)} n={t < land ? tail : Math.max(0, tail - Math.round((t - land) * FPS * 2))} w={r * 0.7} /> : null}
      <Dot at={{ x: at.x, y: at.y + squash * r }} r={r} p={p} sx={flying ? 1 + stretch : 1 + squash * 0.8} sy={flying ? 1 - stretch * 0.7 : 1 - squash} rot={flying ? (Math.atan2(q1.y - q0.y, q1.x - q0.x) * 180) / Math.PI : 0} />
    </>
  );
};

/** Короткий штрих бьёт в одну и ту же точку, от каждого удара она плотнее. */
export const Hits = ({ t, show, hits, hide, at }: { t: number; show: number; hits: number[]; hide: number; at: P }) => {
  const frame = useCurrentFrame();
  if (t < show || t > hide + 0.17) return null;
  const done = hits.filter((h) => t >= h);
  const last = done[done.length - 1];
  const next = hits.find((h) => t < h);
  const r = 7 + done.reduce((sum, h) => sum + 3.6 * inOut(span(t, h, h + 0.1)), 0);
  const kick = last === undefined ? 0 : 5 * Math.exp(-(t - last) * 16);
  // Расстояние острия от точки: замах, разгон, удар, отскок.
  const swing = 0.13;
  let d = 84;
  if (last !== undefined) d = 62 * Math.sin((Math.PI / 2) * span(t, last, last + 0.14));
  if (next !== undefined && t > next - swing) d *= 1 - span(t, next - swing, next) ** 2;
  const dir = { x: -0.64, y: -0.77 };
  const edge = r * 0.9 + d;
  const tip = { x: at.x + dir.x * edge, y: at.y + dir.y * edge };
  const len = 62;
  const p = Math.min(span(t, hits[0] - 0.32, hits[0] - 0.16), 1 - span(t, hits[hits.length - 1] + 0.12, hits[hits.length - 1] + 0.26));
  const end = { x: tip.x + dir.x * len + wob("s", frame, 2), y: tip.y + dir.y * len + wob("t", frame, 2) };
  return (
    <>
      <Dot at={{ x: at.x - dir.x * kick, y: at.y - dir.y * kick }} r={r} p={Math.min(span(t, show, show + 0.2), 1 - span(t, hide, hide + 0.17))} />
      {p > 0 ? <path d={line([end, { x: (tip.x + end.x) / 2 + 2, y: (tip.y + end.y) / 2 - 2 }, tip])} strokeWidth={7} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - p} /> : null}
    </>
  );
};

/** Точка катится под горку, наматывает линии и становится комом; на слове срывается и улетает. */
export const Snowball = ({ t, show, roll, stop, launch, a, b, r0, r1 }: { t: number; show: number; roll: number; stop: number; launch: number; a: P; b: P; r0: number; r1: number }) => {
  const frame = useCurrentFrame();
  const FLY = 0.36;
  if (t < show || t > launch + FLY + 0.1) return null;
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  const dir = { x: (b.x - a.x) / L, y: (b.y - a.y) / L };
  const up = { x: dir.y, y: -dir.x };
  // Разгон под горку и мягкая остановка на краю.
  const prog = (s: number) => {
    const u = span(s, roll, stop);
    return u ** 1.5 * (1 - 0.35 * u ** 3) / 0.65;
  };
  const along = (s: number) => {
    const back = 16 * inOut(span(s, launch - 0.2, launch));
    return Math.min(1, prog(s)) * L - back;
  };
  const size = (s: number) => r0 + (r1 - r0) * Math.min(1, prog(s)) ** 0.9;
  let turn = 0;
  for (let s = roll; s < Math.min(t, launch); s += 1 / FPS) turn += (along(s + 1 / FPS) - along(s)) / size(s);
  const r = size(t);
  const m = along(t);
  const fly = Math.max(0, t - launch) / FLY;
  const base = { x: a.x + dir.x * m + up.x * r, y: a.y + dir.y * m + up.y * r };
  const flight = (f: number): P => ({ x: base.x + 40 * f ** 2, y: base.y - 700 * f ** 1.9 });
  const at = flight(fly);
  const k = span(r, r0, r1);
  const N = Math.round(30 + 110 * k);
  const turns = 2.6 + 1.3 * k;
  const pts = Array.from({ length: N }, (_, i) => {
    const u = i / (N - 1);
    const ang = u * turns * Math.PI * 2;
    const rad = r * (k < 0.12 ? 0.68 * u ** 0.6 : (0.12 + 0.86 * u)) * (1 + wob("b", frame, 0.02) + 0.045 * k * Math.sin(ang * 1.37));
    return { x: rad * Math.cos(ang), y: rad * Math.sin(ang) };
  });
  const w = r0 * 0.72 + (5.5 - r0 * 0.72) * Math.min(1, k * 3);
  const drawn = Math.min(1, prog(t) * 1.02 + 0.16);
  const slopeGone = span(t, launch + 0.04, launch + 0.26);
  const s0 = Math.max(slopeGone, 0);
  const wind = inOut(span(t, launch - 0.2, launch)) * (1 - span(t, launch, launch + 0.07));
  return (
    <>
      {t > roll && s0 < drawn ? (
        <path d={line([{ x: a.x + dir.x * L * s0 * 1.05, y: a.y + dir.y * L * s0 * 1.05 }, { x: a.x + dir.x * L * (s0 + drawn) * 0.52 + wob("l", frame, 1.5), y: a.y + dir.y * L * (s0 + drawn) * 0.52 }, { x: a.x + dir.x * L * drawn * 1.05, y: a.y + dir.y * L * drawn * 1.05 }])} strokeWidth={5} opacity={0.85} />
      ) : null}
      {fly > 0 ? <path d={line([flight(Math.max(0, fly - 0.3)), flight(Math.max(0, fly - 0.12)), at])} strokeWidth={6} opacity={0.55} /> : null}
      <g transform={`translate(${at.x + wind * 2} ${at.y + wind * r * 0.12}) scale(${1 + wind * 0.08 - Math.min(0.2, fly)} ${1 - wind * 0.12 + Math.min(0.25, fly)}) rotate(${(turn * 180) / Math.PI})`}>
        <path d={line(pts)} strokeWidth={w} pathLength={1} strokeDasharray="1 1.2" strokeDashoffset={1 - span(t, show, show + 0.2)} />
      </g>
    </>
  );
};

/** Две точки, между ними неожиданно прорисовывается одна линия. */
export const Link = ({ t, first, second, join, hide, a, b, r }: { t: number; first: number; second: number; join: number; hide: number; a: P; b: P; r: number }) => {
  const frame = useCurrentFrame();
  if (t < first || t > hide + 0.25) return null;
  const go = 1 - (1 - span(t, join, join + 0.26)) ** 3;
  const out = span(t, hide, hide + 0.17);
  const gone = 1 - span(t, hide + 0.06, hide + 0.24);
  const nudge = t > join + 0.12 ? 5 * Math.exp(-(t - join - 0.12) * 11) * Math.sin((t - join - 0.12) * 30) : 0;
  const L = Math.hypot(b.x - a.x, b.y - a.y);
  const n = { x: (b.x - a.x) / L, y: (b.y - a.y) / L };
  const pts = Array.from({ length: 13 }, (_, i) => {
    const u = i / 12;
    const bow = Math.sin(u * Math.PI) * 15 + (i % 12 ? wob(`j${i}`, frame, 1.1) : 0);
    return { x: a.x + n.x * L * u + n.y * bow, y: a.y + n.y * L * u - n.x * bow };
  });
  return (
    <>
      {go > 0 && out < 1 ? <path d={line(pts)} strokeWidth={5.5} pathLength={1} strokeDasharray={`${Math.max(0.001, go - out)} 2`} strokeDashoffset={-out} /> : null}
      <Dot at={a} r={r} p={Math.min(span(t, first, first + 0.2), gone)} />
      <Dot at={{ x: b.x + n.x * nudge, y: b.y + n.y * nudge }} r={r} p={Math.min(span(t, second, second + 0.2), gone)} />
    </>
  );
};

type Props<T> = T extends (p: infer Q) => unknown ? Omit<Q, "t"> : never;
export type Story = { jumps?: Props<typeof Jump>[]; hits?: (Props<typeof Hits> & { size?: number })[]; snow?: Props<typeof Snowball>[]; links?: Props<typeof Link>[] };

export const DotStory = ({ jumps = [], hits = [], snow = [], links = [] }: Story) => {
  const t = useCurrentFrame() / FPS;
  return (
    <svg width={1080} height={1920} viewBox="0 0 1080 1920" fill="none" stroke="#fff" strokeLinecap="round" strokeLinejoin="round" style={{ position: "absolute", inset: 0 }}>
      {jumps.map((x, i) => <Jump key={`j${i}`} t={t} {...x} />)}
      {hits.map((x, i) => (
        <g key={`h${i}`} transform={`translate(${x.at.x} ${x.at.y}) scale(${x.size ?? 1}) translate(${-x.at.x} ${-x.at.y})`}>
          <Hits t={t} {...x} />
        </g>
      ))}
      {snow.map((x, i) => <Snowball key={`s${i}`} t={t} {...x} />)}
      {links.map((x, i) => <Link key={`l${i}`} t={t} {...x} />)}
    </svg>
  );
};
