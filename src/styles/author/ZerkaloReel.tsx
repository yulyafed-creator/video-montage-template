import { PlushTitle } from "./PlushTitle";
import { SceneReel } from "./SceneReel";
import { Draw, Ink, io, Man, mix, out, oval, ring, Scene, u, useT, type Pt } from "./Sketch";

// «Если вам кажется, что вас не любят» v2 (23.12.2026), по образцу «Квантовых скачков» v4.
// Одна фраза - одна сценка. Время - секунды готового ролика, взято по словам.

const HEART: Pt[] = [[0, 26], [-26, 2], [-30, -16], [-16, -28], [-3, -22], [0, -12], [4, -22], [17, -28], [30, -15], [26, 3], [0, 26]];
const place = (pts: Pt[], x: number, y: number, s = 1): Pt[] => pts.map(([a, b]) => [x + a * s, y + b * s]);
const petal = (cx: number, cy: number, deg: number, r0: number, len: number, wide: number): Pt[] => {
  const a = (deg * Math.PI) / 180;
  const f = (l: number, s: number): Pt => [cx + Math.sin(a) * l + Math.cos(a) * s, cy - Math.cos(a) * l + Math.sin(a) * s];
  return [f(r0, -5), f(r0 + len * 0.55, -wide), f(r0 + len, 0), f(r0 + len * 0.55, wide), f(r0, 5)];
};

/** «Вас не любят, вас не ценят, не получаются отношения»: ромашка теряет лепестки. */
const Daisy = () => {
  const t = useT();
  const fall = [0.98, 1.2, 1.55, 1.75, 2.0, 2.4, 2.86];
  const [cx, cy] = [205, 385];
  const nod = 16 * io(u(t, 2.86, 3.2));
  return (
    <Scene a={0.1} b={3.42}>
      <g transform={`rotate(${nod} 205 640)`}>
        <Ink k="st" pts={[[cx, cy + 24], [cx + 8, cy + 110], [cx - 4, cy + 230]]} smooth p={u(t, 0.1, 0.35)} w={8} />
        <Ink k="lf" pts={[[cx + 4, cy + 160], [cx + 40, cy + 118], [cx + 66, cy + 126], [cx + 40, cy + 158], [cx + 4, cy + 160]]} smooth p={u(t, 0.3, 0.45)} w={7} />
        <Ink k="ce" pts={oval(cx, cy, 24)} smooth p={u(t, 0.3, 0.45)} w={8} />
        {fall.map((h, i) => {
          const s = Math.max(0, t - h);
          if (s > 0.95) return null;
          const deg = i * (360 / 7);
          const tug = t < h ? 7 * io(u(t, h - 0.14, h)) : 0;
          const pts = petal(cx, cy, deg, 27 + tug, 62, 21);
          const mx = cx + Math.sin((deg * Math.PI) / 180) * 58;
          const my = cy - Math.cos((deg * Math.PI) / 180) * 58;
          return (
            <g key={h} opacity={1 - u(s, 0.7, 0.95)} transform={`translate(${26 * Math.sin(s * 8 + i)*Math.min(1, s * 3)} ${190 * s ** 1.5 + 60 * s}) rotate(${80 * Math.sin(s * 5 + i * 2) * Math.min(1, s * 2)} ${mx} ${my})`}>
              <Ink k={`pe${i}`} pts={pts} smooth p={u(t, 0.4 + i * 0.05, 0.52 + i * 0.05)} w={7} />
            </g>
          );
        })}
      </g>
    </Scene>
  );
};

/** «Вы какая-то не такая, вас бросают»: квадрат не лезет в круглое отверстие и его выкидывает. */
const Peg = () => {
  const t = useT();
  const [cx, y] = [908, 520];
  const tries = [3.72, 4.05];
  const throwAt = 4.42;
  const h = tries.reduce((s, x) => Math.min(s, 1 - Math.max(0, 1 - Math.abs(t - x) / 0.15)), 1);
  const bounce = ring(t - tries[0], 4, 46, 12) + ring(t - tries[1], 5, 46, 12);
  const f = Math.max(0, t - throwAt);
  const drop = out(u(t, 3.45, 3.6));
  const px = cx + 40 * Math.sin(t * 60) * 0.06 * (1 - h) - 560 * f;
  const py = mix(300, y - 52, 1 - h * 0.62) - 620 * f + 1050 * f * f;
  return (
    <Scene a={3.42} b={5.06}>
      <g transform={`translate(0 ${bounce})`}>
        <Draw k="bo" p={u(t, 3.42, 3.68)} w={8} list={[oval(cx, y, 88, 30), oval(cx, y, 40, 13)]} />
        <Ink k="bs" pts={[[cx - 88, y + 4], [cx - 84, y + 34], [cx - 40, y + 56], [cx, y + 61], [cx + 40, y + 56], [cx + 84, y + 34], [cx + 88, y + 4]]} smooth p={u(t, 3.55, 3.7)} w={8} />
      </g>
      <g transform={`translate(${px} ${py}) rotate(${f * -560 + (1 - h) * 7 * Math.sin(t * 50)}) scale(${drop})`}>
        <Ink k="sq" pts={[[-40, -40], [40, -41], [41, 40], [-41, 41], [-40, -44]]} w={8} />
        <Ink k="e1" pts={[[-14, -10], [-14, -5]]} w={8} />
        <Ink k="e2" pts={[[14, -10], [14, -5]]} w={8} />
        <Ink k="mo" pts={[[-14, 17], [0, 9], [14, 17]]} smooth w={6} />
      </g>
    </Scene>
  );
};

/** «Мир такой несправедливый... вернусь в реальность»: весы перекашивает, потом они выравниваются. */
const Scales = () => {
  const t = useT();
  const tip = 27 * (io(u(t, 6.0, 6.25)) + ring(t - 6.25, 0.18, 17, 4)) * (1 - io(u(t, 7.3, 7.62))) + ring(t - 7.62, 7, 13, 3.5);
  const a = (tip * Math.PI) / 180;
  const [cx, cy, R] = [208, 330, 92];
  const ends: Pt[] = [[cx - R * Math.cos(a), cy - R * Math.sin(a)], [cx + R * Math.cos(a), cy + R * Math.sin(a)]];
  return (
    <Scene a={5.6} b={8.02}>
      <Draw k="po" p={u(t, 5.6, 5.85)} w={8} smooth={false} list={[[[cx, cy - 22], [cx, cy + 236]], [[cx - 56, cy + 238], [cx + 56, cy + 237]]]} />
      <Ink k="be" pts={ends} p={u(t, 5.8, 5.92)} w={8} />
      {ends.map(([x, y], i) => (
        <g key={i} transform={`rotate(${-tip * 0.25} ${x} ${y})`}>
          <Draw k={`pa${i}`} p={u(t, 5.88, 6.05)} w={7} list={[[[x, y], [x - 38, y + 88]], [[x, y], [x + 38, y + 88]], [[x - 46, y + 88], [x - 30, y + 112], [x, y + 120], [x + 30, y + 112], [x + 46, y + 88], [x - 46, y + 88]]]} />
        </g>
      ))}
      <Ink k="we" pts={[[ends[1][0] - 19, ends[1][1] + 84], [ends[1][0] - 12, ends[1][1] + 52], [ends[1][0] + 12, ends[1][1] + 52], [ends[1][0] + 19, ends[1][1] + 84]]} p={u(t, 5.96, 6.06)} w={7} />
      {t > 7.2 ? <Ink k="wh" pts={[[ends[0][0] - 19, mix(250, ends[0][1] + 84, u(t, 7.2, 7.34) ** 2)], [ends[0][0] - 12, mix(218, ends[0][1] + 52, u(t, 7.2, 7.34) ** 2)], [ends[0][0] + 12, mix(218, ends[0][1] + 52, u(t, 7.2, 7.34) ** 2)], [ends[0][0] + 19, mix(250, ends[0][1] + 84, u(t, 7.2, 7.34) ** 2)]]} w={7} /> : null}
    </Scene>
  );
};

/** «Займётесь своей самоценностью»: с булыжника сбивают лишнее, внутри алмаз. */
const Gem = ({ b: end = 10.62 }: { b?: number }) => {
  const t = useT();
  const hits = [9.2, 9.45, 9.7];
  const n = hits.filter((h) => t >= h).length;
  const last = hits[n - 1];
  const kick = last ? ring(t - last, 5, 48, 13) : 0;
  const [cx, cy] = [906, 420];
  const g = (pts: Pt[]) => place(pts, cx, cy);
  const shell: Pt[][] = [[[-2, -84], [-46, -78], [-84, -40], [-88, 8], [-52, 66], [-2, 92]], [[-2, 92], [44, 74], [86, 22]], [[86, 22], [80, -44], [38, -80], [-2, -84]]];
  const chisel = hits.reduce((s, h) => Math.max(s, 1 - Math.abs(t - h) / 0.1), 0);
  return (
    <Scene a={8.75} b={end}>
      {shell.map((pts, i) => {
        const f = Math.max(0, t - hits[i]);
        const d = [-0.3, 0.35, 0.7][i];
        return f > 0.36 ? null : (
          <g key={i} opacity={1 - u(f, 0.18, 0.36)} transform={`translate(${kick + d * 190 * f} ${-90 * f + 900 * f * f}) rotate(${d * 160 * f} ${cx} ${cy})`}>
            <Ink k={`sh${i}`} pts={g(pts)} p={u(t, 8.76 + i * 0.09, 8.88 + i * 0.09)} w={8} />
          </g>
        );
      })}
      {n > 0 ? (
        <g transform={`translate(${kick} 0)`}>
          <Draw k="gm" p={u(t, 9.2, 9.75)} w={7} smooth={false} list={[g([[-44, -52], [44, -53], [80, -14], [0, 74], [-80, -14], [-44, -52]]), g([[-80, -14], [80, -14]]), g([[-44, -52], [-27, -14], [0, 74], [27, -14], [44, -53]]), g([[-27, -14], [0, -53], [27, -14]])]} />
        </g>
      ) : null}
      {t < 9.85 && t > 8.95 ? (
        <g opacity={1 - u(t, 9.75, 9.85)} transform={`translate(${-26 + 26 * chisel} ${-26 + 26 * chisel})`}>
          <Ink k="ch" pts={g([[-112, -108], [-62, -62]])} w={12} p={u(t, 8.95, 9.05)} />
        </g>
      ) : null}
      {[-60, -90, -120, 0, 180].map((d, i) => {
        const a = (d * Math.PI) / 180;
        return <Ink key={d} k={`sr${i}`} pts={[[cx + 98 * Math.cos(a), cy - 6 + 84 * Math.sin(a)], [cx + (i > 2 ? 100 : 132) * Math.cos(a), cy - 6 + 116 * Math.sin(a)]]} p={i > 2 ? 0 : out(u(t, 9.86, 9.98))} from={u(t, 10.2, 10.36)} w={7} />;
      })}
    </Scene>
  );
};

/** «Классная, прекрасная, достойная, красивая, умная»: корона падает за голову, на каждом слове загорается зубец. */
const Crown = ({ a: start = 12.75, land = 13.12, b: end = 16.12, words = [13.12, 13.66, 14.17, 14.8, 15.53] }: { a?: number; land?: number; b?: number; words?: number[] }) => {
  const t = useT();
  const f = u(t, start, land);
  const y = mix(-260, 0, f * f) - Math.abs(ring(t - land, 26, 13, 6));
  const cx = 590;
  const tips: Pt[] = [[-232, 330], [-120, 292], [0, 268], [120, 292], [232, 330]];
  const zig: Pt[] = [[-176, 700], [-232, 330], [-168, 420], [-120, 292], [-62, 402], [0, 268], [62, 402], [120, 292], [168, 420], [232, 330], [176, 700]];
  return (
    <Scene a={start} b={end}>
      <g transform={`translate(${cx} ${y}) rotate(${ring(t - land, 5, 13, 5)} 0 560)`}>
        <Ink k="cr" pts={zig} w={9} />
        {tips.map(([x, ty], i) => {
          const s = t - words[i];
          const on = out(u(s, 0, 0.12));
          const r = 11 + 8 * on + (s > 0 ? ring(s, 6, 24, 8) : 0);
          return (
            <g key={i}>
              <Ink k={`ti${i}`} pts={oval(x, ty - 6, r, r, 0, 372, 10)} smooth w={7} fill={s > 0.05 ? "#fff" : undefined} />
              {[-50, 0, 50].map((d) => {
                const a = ((d + x * 0.09) * Math.PI) / 180;
                return <Ink key={d} k={`tr${i}${d}`} pts={[[x + 27 * Math.sin(a), ty - 6 - 27 * Math.cos(a)], [x + 46 * Math.sin(a), ty - 6 - 46 * Math.cos(a)]]} p={u(s, 0.03, 0.12)} from={u(s, 0.24, 0.4)} w={6} />;
              })}
            </g>
          );
        })}
      </g>
    </Scene>
  );
};

/** «Мир будет вам зеркалить ровно такое же отношение, ровно такой же подход»: сердце возвращается сердцем, молния - молнией. */
const Mirror = () => {
  const t = useT();
  const from: Pt = [172, 455];
  const to: Pt = [872, 420];
  const fly = (a: number, m: number, b: number) => {
    if (t < a || t > b) return null;
    const back = t > m;
    const q = back ? 1 - u(t, m, b) : u(t, a, m);
    return { x: mix(from[0], to[0], q), y: mix(from[1], to[1], q) - 4 * 165 * q * (1 - q), q, back };
  };
  const heart = fly(17.75, 18.18, 18.72);
  const bolt = fly(19.3, 19.62, 20.02);
  const hitH = ring(t - 18.18, 6, 40, 9) + ring(t - 19.62, 9, 46, 8);
  const got = t - 18.72;
  const zap = t - 20.02;
  const happy = got > 0 && got < 0.5 ? Math.abs(Math.sin(got * 13)) * 16 : 0;
  const arms = zap > 0 ? 150 : t > 17.6 && t < 17.95 ? 112 : t > 19.18 && t < 19.45 ? 112 : got > 0 && got < 0.5 ? 140 : 38;
  const BOLT: Pt[] = [[10, -34], [-18, 4], [4, 4], [-10, 34], [20, -6], [0, -6], [10, -34]];
  return (
    <Scene a={17.25} b={20.6}>
      <g transform={`rotate(${hitH * 0.6} 915 560) translate(${hitH} 0)`}>
        <Draw k="mi" p={u(t, 17.27, 17.6)} w={8} list={[oval(918, 410, 74, 128), oval(918, 410, 59, 110), [[918, 538], [919, 590]], [[874, 592], [964, 591]]]} />
        <Draw k="gl" p={u(t, 17.55, 17.68)} w={6} list={[[[888, 352], [916, 322]], [[890, 382], [938, 332]]]} />
      </g>
      <g opacity={u(t, 17.4, 17.55)} transform={zap > 0 ? `translate(${ring(zap, 7, 60, 5)} 0)` : undefined}>
        <Man x={132} y={596 - happy} h={168} w={7.5} arms={arms} legs={zap > 0 ? 30 : 15} turn={zap > 0.16 ? -78 * out(u(zap, 0.16, 0.36)) : 0} />
      </g>
      {heart ? <Ink k="he" pts={place(HEART, heart.x, heart.y, 1.05)} smooth w={7} fill={heart.back ? "#fff" : undefined} /> : null}
      {got > 0 && got < 0.42 ? <Ink k="hg" pts={place(HEART, 132, 400 - 40 * got, 1.05 + 0.5 * got)} smooth w={7} fill="#fff" o={1 - u(got, 0.25, 0.42)} /> : null}
      {bolt ? <g transform={`translate(${bolt.x} ${bolt.y}) rotate(${bolt.back ? 62 : -62})`}><Ink k="bl" pts={BOLT} w={7} fill={bolt.back ? "#fff" : undefined} /></g> : null}
      {zap > 0 && zap < 0.2 ? [0, 60, 120, 180, 240, 300].map((d) => <Ink key={d} k={`za${d}`} pts={[[150 + 34 * Math.cos(d / 57.3), 480 + 34 * Math.sin(d / 57.3)], [150 + 62 * Math.cos(d / 57.3), 480 + 62 * Math.sin(d / 57.3)]]} w={7} />) : null}
    </Scene>
  );
};

/** «Пенять на окружающий мир... бесполезно»: человечек пинает Землю, ей всё равно, а он падает. */
const Kick = () => {
  const t = useT();
  const kicks = [21.05, 21.72, 22.2, 22.84];
  const k = kicks.reduce((s, h) => Math.max(s, 1 - Math.abs(t - h) / 0.13), 0);
  const last = kicks.filter((h) => t >= h).pop();
  const jolt = last ? ring(t - last, 2.5, 60, 14) : 0;
  const down = out(u(t, 23.16, 23.4));
  const [cx, cy, r] = [905, 455, 92];
  const spin = t * 0.35;
  return (
    <Scene a={20.72} b={23.9}>
      <g transform={`translate(${jolt} 0)`}>
        <Draw k="gl" p={u(t, 20.72, 21)} w={8} list={[oval(cx, cy, r), [[cx - 88, cy - 26], [cx, cy - 16], [cx + 88, cy - 26]], [[cx - 86, cy + 34], [cx, cy + 46], [cx + 86, cy + 34]]]} />
        {[0, 1, 2].map((i) => {
          const ph = Math.sin(((spin + i / 3) % 1) * Math.PI - Math.PI / 2);
          return <Ink key={i} k={`me${i}`} pts={[[cx, cy - r], [cx + r * 0.9 * ph, cy - r * 0.5], [cx + r * 1.02 * ph, cy], [cx + r * 0.9 * ph, cy + r * 0.5], [cx, cy + r]]} smooth w={5.5} p={u(t, 20.95, 21.05)} />;
        })}
      </g>
      <Ink k="fl" pts={[[528, 386], [610, 381], [690, 384], [752, 380]]} smooth p={u(t, 20.75, 20.95)} w={7} />
      <g opacity={u(t, 20.85, 21)} transform={`translate(${mix(700, 676, down)} ${mix(372, 380, down)}) rotate(${-86 * down})`}>
        <Ink k="kh" pts={oval(0, -112, 16)} smooth w={7} />
        <Ink k="kb" pts={[[0, -94], [mix(0, -10, k), -48]]} w={7} />
        <Ink k="ka" pts={[[-30, -66 - 16 * k], [0, -86], [30, -66 - 16 * k]]} w={7} />
        <Ink k="kl" pts={[[mix(0, -10, k), -48], [-14, 0]]} w={7} />
        <Ink k="kr" pts={[[mix(0, -10, k), -48], [mix(16, 60, k), mix(0, -40, k)], [mix(16, 98, k), mix(2, -28, k)]]} w={7} />
      </g>
      {k > 0.6 ? [-26, 0, 26].map((d) => <Ink key={d} k={`kk${d}`} pts={[[cx - r - 16, 352 + d * 0.8], [cx - r - 38, 352 + d * 1.5]]} w={6} />) : null}
      {down > 0.9 ? [0, 1, 2].map((i) => { const a = t * 7 + i * 2.1; return <Ink key={i} k={`sz${i}`} pts={oval(560 + 40 * Math.cos(a), 318 + 11 * Math.sin(a), 6, 6, 0, 372, 7)} smooth w={5} />; }) : null}
    </Scene>
  );
};

/** «Мир - это проекция ваших бессознательных конструкций в голове»: из-за головы бьёт луч проектора, в нём мир, а за миром - мозг. */
const Projection = () => {
  const t = useT();
  const swap = 26.98;
  const beam = out(u(t, 24.42, 24.7));
  const flick = t > swap - 0.3 && t < swap + 0.12 ? (Math.floor(t * 30) % 2 ? 1 : 0.25) : 0.92 + 0.08 * Math.sin(t * 40);
  const src: Pt = [600, 640];
  const [cx, cy, r] = [204, 410, 104];
  const ray = (tx: number, ty: number): Pt[] => [src, [mix(src[0], tx, beam), mix(src[1], ty, beam)]];
  const spin = t * 0.45;
  const b = ([x, y]: Pt): Pt => [cx - 112 + x * 1.12, cy - 104 + y * 1.12];
  const brain: Pt[][] = [([[98, 32], [70, 14], [42, 28], [34, 54], [12, 72], [14, 108], [30, 126], [36, 158], [68, 172], [98, 156], [98, 32]] as Pt[]).map(b), ([[100, 32], [130, 14], [158, 28], [166, 54], [188, 72], [186, 108], [170, 126], [164, 158], [132, 172], [102, 156]] as Pt[]).map(b), ([[70, 48], [58, 62], [74, 78], [54, 92]] as Pt[]).map(b), ([[34, 108], [56, 112], [62, 134], [80, 130]] as Pt[]).map(b), ([[130, 48], [144, 62], [126, 80], [148, 92]] as Pt[]).map(b), ([[166, 108], [144, 114], [140, 134], [120, 130]] as Pt[]).map(b)];
  return (
    <Scene a={24.38} b={27.88}>
      <Ink k="r1" pts={ray(cx + 34, cy - r - 12)} w={6} o={0.8 * flick} />
      <Ink k="r2" pts={ray(cx + 24, cy + r + 14)} w={6} o={0.8 * flick} />
      {[0.25, 0.5, 0.75].map((q, i) => <Ink key={q} k={`rr${i}`} pts={[[mix(src[0], cx + 112, 0.45 + 0.4 * ((t * 0.9 + q) % 1)), mix(src[1], cy - 60 + 130 * q, 0.45 + 0.4 * ((t * 0.9 + q) % 1))], [mix(src[0], cx + 112, 0.53 + 0.4 * ((t * 0.9 + q) % 1)), mix(src[1], cy - 60 + 130 * q, 0.53 + 0.4 * ((t * 0.9 + q) % 1))]]} w={5} o={0.6 * beam} />)}
      <g opacity={flick}>
        {t < swap ? (
          <>
            <Draw k="wo" p={u(t, 24.62, 24.95)} w={8} list={[oval(cx, cy, r), [[cx - 96, cy - 34], [cx, cy - 24], [cx + 96, cy - 34]], [[cx - 95, cy + 38], [cx, cy + 50], [cx + 95, cy + 38]]]} />
            {[0, 1, 2].map((i) => {
              const ph = Math.sin(((spin + i / 3) % 1) * Math.PI - Math.PI / 2);
              return <Ink key={i} k={`wm${i}`} pts={[[cx, cy - r], [cx + r * 0.9 * ph, cy - r * 0.5], [cx + r * 1.02 * ph, cy], [cx + r * 0.9 * ph, cy + r * 0.5], [cx, cy + r]]} smooth w={6} p={u(t, 24.9, 25.05)} />;
            })}
          </>
        ) : (
          <Draw k="wb" p={u(t, swap, swap + 0.3)} w={8} list={brain} />
        )}
      </g>
    </Scene>
  );
};

/** «Зарабатывали кучу денег»: монеты сыплются в шаткую стопку. */
const Coins = ({ b: end = 31.95 }: { b?: number }) => {
  const t = useT();
  const n = 9;
  const [cx, base] = [908, 580];
  const sway = (i: number) => 0.9 * i * Math.sin(t * 9) * u(t, 30.6, 31) + ((i * 37) % 11) - 5;
  return (
    <Scene a={29.95} b={end}>
      {Array.from({ length: n }, (_, i) => {
        const land = 30.18 + 0.95 * (i / n) ** 0.85;
        const f = u(t, land - 0.2, land);
        if (f <= 0) return null;
        const y = mix(262, base - i * 30, f * f) - Math.abs(ring(t - land, 8, 30, 14));
        const x = cx + sway(i) * f;
        return (
          <g key={i}>
            <Ink k={`cb${i}`} pts={[[x - 66, y], [x - 64, y + 20], [x - 30, y + 34], [x, y + 37], [x + 30, y + 34], [x + 64, y + 20], [x + 66, y]]} smooth w={7} fill="#060606" />
            <Ink k={`ct${i}`} pts={oval(x, y, 66, 17)} smooth w={7} fill="#060606" />
          </g>
        );
      })}
    </Scene>
  );
};

/** «Заниматься своими нейронами, своей головой»: мозг качает штангу. */
const Gym = ({ a: start = 32.15, b: end = 35.3, rate = 1 }: { a?: number; b?: number; rate?: number }) => {
  const t = 32.15 + (useT() - start) * rate;
  const reps = [33.0, 33.75, 34.45, 34.95];
  const lift = reps.reduce((s, h) => Math.max(s, io(Math.max(0, 1 - Math.abs(t - h) / 0.27))), 0);
  const strain = lift > 0.6 ? 2.2 * Math.sin(t * 70) : 0;
  const [cx, cy] = [204, 500];
  const b = ([x, y]: Pt): Pt => [cx - 88 + x * 0.88, cy - 80 + y * 0.88 - 5 * lift];
  const brain: Pt[][] = [([[98, 32], [70, 14], [42, 28], [34, 54], [12, 72], [14, 108], [30, 126], [36, 158], [68, 172], [98, 156], [98, 32]] as Pt[]).map(b), ([[100, 32], [130, 14], [158, 28], [166, 54], [188, 72], [186, 108], [170, 126], [164, 158], [132, 172], [102, 156]] as Pt[]).map(b)];
  const bar = mix(cy - 112, cy - 200, lift);
  const eye = (x: number) => [[x - 9, cy - 8], [x, cy - 8 - (lift > 0.5 ? 0 : 6)], [x + 9, cy - 8]] as Pt[];
  return (
    <Scene a={start} b={end}>
      <g transform={`translate(${strain} 0)`}>
        <Draw k="gb" p={u(t, 32.17, 32.6)} w={8} list={brain} />
        <Ink k="ey1" pts={eye(cx - 34)} smooth w={6.5} p={u(t, 32.55, 32.65)} />
        <Ink k="ey2" pts={eye(cx + 34)} smooth w={6.5} p={u(t, 32.55, 32.65)} />
        <Ink k="gm" pts={[[cx - 15, cy + 24], [cx, cy + 24 + (lift > 0.5 ? 0 : 7)], [cx + 15, cy + 24]]} smooth w={6.5} p={u(t, 32.6, 32.7)} />
        {[-1, 1].map((s) => <Ink key={s} k={`ga${s}`} pts={[[cx + s * 72, cy - 14], [cx + s * mix(104, 82, lift), cy - mix(48, 100, lift)], [cx + s * 58, bar]]} w={8} p={u(t, 32.6, 32.75)} />)}
        <Draw k="br" p={u(t, 32.7, 32.9)} w={9} smooth={false} list={[[[cx - 104, bar], [cx, bar + 5 * lift], [cx + 104, bar]], [[cx - 92, bar - 34], [cx - 92, bar + 34]], [[cx + 92, bar - 34], [cx + 92, bar + 34]], [[cx - 108, bar - 22], [cx - 108, bar + 22]], [[cx + 108, bar - 22], [cx + 108, bar + 22]]]} />
      </g>
    </Scene>
  );
};

/** «Только потом уже что-то будет»: из земли прорастает та же ромашка и расцветает. */
const Bloom = () => {
  const t = useT();
  const g = out(u(t, 35.42, 35.8));
  const [cx, base] = [914, 596];
  const top = mix(base, 372, g);
  const open = 35.76;
  return (
    <Scene a={35.32} b={36.7}>
      <Ink k="gr" pts={[[cx - 50, base + 1], [cx - 20, base - 6], [cx + 24, base - 5], [cx + 74, base + 3]]} smooth p={u(t, 35.33, 35.43)} w={8} />
      <Ink k="bs" pts={[[cx, base - 4], [cx - 10 * Math.sin(g * 5), (base + top) / 2], [cx, top + 20]]} smooth w={8} o={g > 0.03 ? 1 : 0} />
      <Ink k="b1" pts={[[cx, base - 60], [cx + 38, base - 104], [cx + 64, base - 96], [cx + 40, base - 64], [cx, base - 60]]} smooth p={u(t, 35.6, 35.74)} w={7} />
      <Ink k="b2" pts={[[cx, base - 90], [cx - 36, base - 130], [cx - 60, base - 122], [cx - 38, base - 92], [cx, base - 90]]} smooth p={u(t, 35.66, 35.8)} w={7} />
      {g > 0.5 ? <Ink k="bc" pts={oval(cx, top, 23)} smooth p={u(t, 35.62, 35.75)} w={8} /> : null}
      {Array.from({ length: 7 }, (_, i) => {
        const s = t - open - i * 0.035;
        if (s <= 0) return null;
        const len = 60 * (1 - Math.exp(-s * 16) * Math.cos(s * 24));
        return <Ink key={i} k={`bp${i}`} pts={petal(cx, top, i * (360 / 7) + 5 * Math.sin(t * 6), 27, len, 21 * Math.min(1, s * 9))} smooth w={7} />;
      })}
    </Scene>
  );
};

/** Кадры, где нужна вырезка ведущей (cut-person.py). */
const BEHIND: [number, number][] = [[382, 484], [731, 837]];
/** v3 с мемами: корона позже, проекция на том же месте. */
const BEHIND_MEMES: [number, number][] = [[447, 515], [731, 837]];

/** v4: плавающие плюшевые слова за головой - вопрос в начале и ответ на «сами себя не полюбите». */
const Letters = ({ dir }: { dir: string }) => (
  <>
    <PlushTitle dir={`${dir}/abc/title`} sizes={[[175, 244], [160, 244], [172, 244], [226, 244], [171, 244], [163, 244], [159, 244], [147, 244]]} size={172} cx={540} cy={345} k={0.88} from={0} to={3.36} gapAfter={[1]} early={0.3} />
    <PlushTitle dir={`${dir}/abc/self`} sizes={[[267, 319], [247, 319], [266, 319], [251, 319]]} size={225} cx={560} cy={352} k={0.93} from={10.1} to={11.95} step={0.08} />
  </>
);

/** memes - вариант v3: мемы в основе (12,1-14,9; 20,9-23,87; 32,88-35,3), сценки между ними. */
export const ZerkaloReel = ({ dir, person = true, memes = false, letters = false, ink }: { dir: string; person?: boolean; memes?: boolean; letters?: boolean; ink?: number }) => (
  <SceneReel
    dir={dir}
    person={person}
    ink={ink}
    behind={letters ? [[0, 102], [302, 360], ...BEHIND_MEMES] : memes ? BEHIND_MEMES : BEHIND}
    title={letters ? <Letters dir={dir} /> : null}
    back={
      <>
        {memes ? <Crown a={14.93} land={15.18} b={17.15} words={[15.18, 15.3, 15.42, 15.54, 15.66]} /> : <Crown />}
        <Projection />
      </>
    }
    front={
      <>
        {letters ? null : <Daisy />}
        <Peg />
        <Scales />
        <Gem b={letters ? 10.14 : undefined} />
        <Mirror />
        {memes ? null : <Kick />}
        <Coins b={memes ? 31.2 : undefined} />
        {memes ? <Gym a={31.22} b={32.88} rate={1.75} /> : <Gym />}
        <Bloom />
      </>
    }
  />
);
