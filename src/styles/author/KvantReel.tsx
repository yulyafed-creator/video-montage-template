import { AbsoluteFill, Html5Audio, Img, OffthreadVideo, random, staticFile, useCurrentFrame } from "remotion";
import { PlushTitle } from "./PlushTitle";
import { IG_FRAME, Clock, Draw, Ink, io, Man, mix, out, oval, Page, ring, Scene, u, useT, type Pt } from "./Sketch";

// «Квантовые скачки» v4 (23.12.2026): одна фраза - одна сценка, предмет что-то делает.
// Время - секунды готового ролика, взято по словам. Все рисунки в x 75-1005, ниже y 240.

const at = (t: number, times: number[]) => times.filter((x) => t >= x);

/** «Квантовые скачки, переходы между реальностями»: человечек прыгает из портала в портал. */
const Portals = () => {
  const t = useT();
  const gate = (k: string, x: number, open: number, close: number) => {
    const s = out(u(t, open, open + 0.25)) * (1 - io(u(t, close, close + 0.22)));
    if (s <= 0.02) return null;
    const a = t * 420;
    return (
      <g transform={`translate(${x} 430) scale(${s} ${0.35 + 0.65 * s})`}>
        <Ink k={`${k}1`} pts={oval(0, 0, 78, 128)} smooth w={8} />
        <Ink k={`${k}2`} pts={oval(0, 0, 52, 92, a, 250)} smooth w={6} />
        <Ink k={`${k}3`} pts={oval(0, 0, 26, 52, a + 140, 230)} smooth w={5} />
      </g>
    );
  };
  const f = u(t, 0.72, 1.5);
  const grow = Math.min(out(u(t, 0.6, 0.8)), 1 - io(u(t, 1.44, 1.6)));
  return (
    <Scene a={0.04} b={2}>
      {gate("pa", 165, 0.05, 1.15)}
      {gate("pb", 915, 0.62, 1.66)}
      {grow > 0.03 ? <Man x={mix(165, 915, f)} y={490 - 4 * 160 * f * (1 - f)} h={118 * grow} arms={118} legs={34} turn={360 * io(f)} /> : null}
    </Scene>
  );
};

/** «Плоская земля»: шар шлёпается в блин. */
const Earth = () => {
  const t = useT();
  const hit = 2.36;
  const flat = io(u(t, hit, hit + 0.1));
  const wob = ring(t - hit - 0.1, 0.13, 26, 6);
  const sy = mix(1, 0.2, flat) + wob;
  const sx = mix(1, 1.2, flat) - wob * 0.4;
  const [cx, base, r] = [212, 560, 114];
  const f = (pts: Pt[]): Pt[] => pts.map(([x, y]) => [cx + x * sx, base - (r - y) * sy]);
  return (
    <Scene a={1.98} b={3.3}>
      <Draw k="ea" p={u(t, 1.98, 2.28)} w={8} list={[f(oval(0, 0, r)), f([[-70, -62], [-30, -84], [6, -66], [-4, -34], [-38, -22], [-66, -34], [-70, -62]]), f([[14, 6], [52, -14], [84, 6], [70, 44], [36, 64], [18, 38], [14, 6]]), f([[-88, 22], [-56, 14], [-40, 38], [-60, 62], [-80, 50], [-88, 22]])]} />
      {[-1, 1].map((s) => (
        <Ink key={s} k={`ed${s}`} pts={[[cx + s * mix(128, 150, u(t, hit, hit + 0.2)), base - 6], [cx + s * mix(134, 172, u(t, hit, hit + 0.2)), base - 30]]} p={u(t, hit + 0.02, hit + 0.12)} from={u(t, hit + 0.16, hit + 0.3)} w={6} />
      ))}
    </Scene>
  );
};

/** «Мракобесия... заполонило весь интернет»: лента в телефоне несётся всё быстрее. */
const Feed = () => {
  const t = useT();
  const s = Math.max(0, t - 4.05);
  const scroll = 26 * s + 105 * s ** 2.35;
  const shake = 5 * u(t, 5.2, 6.2) * Math.sin(t * 74);
  const icons: Pt[][][] = [
    [oval(0, -4, 27), [[-20, 28], [20, 28]], [[-12, -14], [0, -22]]],
    [[[-34, 0], [0, -20], [34, 0], [0, 20], [-34, 0]], oval(0, 0, 8)],
    [[[12, -28], [-20, -14], [-20, 16], [12, 28], [-4, 0], [12, -28]]],
    [[[0, -30], [18, 26], [-29, -9], [29, -9], [-18, 26], [0, -30]]],
    [[[8, -30], [-16, 4], [2, 4], [-8, 30], [18, -6], [0, -6], [8, -30]]],
  ];
  const [x, y, w, h] = [826, 262, 172, 316];
  return (
    <Scene a={3.45} b={6.6}>
      <defs>
        <clipPath id="feed"><rect x={x + 8} y={y + 26} width={w - 16} height={h - 52} /></clipPath>
      </defs>
      <g transform={`translate(${shake} ${Math.abs(shake) * 0.4}) rotate(${shake * 0.35} ${x + w / 2} ${y + h / 2})`}>
        <Draw k="ph" p={u(t, 3.5, 4)} w={8} smooth={false} list={[[[x + 14, y], [x + w - 14, y + 1], [x + w, y + 14], [x + w, y + h - 14], [x + w - 14, y + h], [x + 14, y + h], [x, y + h - 14], [x, y + 14], [x + 14, y]], [[x + 66, y + 13], [x + 106, y + 13]]]} />
        <g clipPath="url(#feed)">
          {t > 4 ? Array.from({ length: 7 }, (_, i) => {
            const n = Math.floor(scroll / 86) + i;
            const yy = y + 76 + i * 86 - (scroll % 86);
            const fast = u(t, 5.5, 6.3);
            return (
              <g key={n} transform={`translate(${x + 48} ${yy})`} opacity={i > 3 && t < 4.1 ? 0 : 1}>
                {icons[n % 5].map((pts, m) => <Ink key={m} k={`ic${n % 5}${m}`} pts={pts} smooth={n % 5 < 3} w={5.5} p={u(t, 4 + i * 0.05, 4.2 + i * 0.05)} />)}
                <Ink k={`l${n % 3}`} pts={[[48, -9], [100 - (n % 3) * 10, -10]]} w={5} />
                <Ink k={`m${n % 3}`} pts={[[48, 12], [82 + (n % 2) * 12, 12]]} w={5} />
                {fast > 0 ? <Ink k={`v${n % 4}`} pts={[[mix(-30, 90, random(`v${n}`)), -34], [mix(-30, 90, random(`v${n}`)), 34]]} w={4} o={0.6 * fast} /> : null}
              </g>
            );
          }) : null}
        </g>
      </g>
    </Scene>
  );
};

/** «Сила накопленного потенциала»: батарейка заряжается штриховкой, на полном заряде её распирает. */
const Battery = () => {
  const t = useT();
  const full = 10.72;
  const c = 0.22 * io(u(t, 9.73, 10)) + 0.33 * io(u(t, 10.15, 10.4)) + 0.45 * io(u(t, 10.5, full));
  const [x, y, w, h] = [122, 318, 158, 246];
  const zig: Pt[] = Array.from({ length: 19 }, (_, i) => [i % 2 ? x + w - 20 : x + 20, y + h - 20 - (i * (h - 38)) / 18]);
  const swell = 0.1 * u(t, full, full + 0.08) * Math.exp(-Math.max(0, t - full) * 3) + ring(t - full, 0.05, 34, 5);
  const jolt = (u(t, 9.73, 10) % 1 ? 2.5 : 0) * Math.sin(t * 80) + ring(t - full, 6, 60, 5);
  return (
    <Scene a={9.4} b={11.5}>
      <g transform={`translate(${x + w / 2 + jolt} ${y + h / 2}) scale(${1 + swell * 1.3} ${1 + swell * 0.6}) translate(${-x - w / 2} ${-y - h / 2})`}>
        <Draw k="ba" p={u(t, 9.42, 9.72)} w={8} smooth={false} list={[[[x + 6, y], [x + w - 4, y - 2], [x + w, y + h], [x, y + h + 2], [x + 4, y]], [[x + 50, y - 3], [x + 51, y - 28], [x + w - 50, y - 29], [x + w - 49, y - 3]]]} />
        <Ink k="bz" pts={zig} p={c} w={9} />
      </g>
      {[-52, 0, 52].map((a, i) => {
        const [sx, sy] = [Math.sin((a * Math.PI) / 180), -Math.cos((a * Math.PI) / 180)];
        return <Ink key={a} k={`br${i}`} pts={[[201 + sx * 74, 326 + sy * 50], [201 + sx * 112, 326 + sy * 80]]} p={out(u(t, full + 0.02, full + 0.14))} from={u(t, full + 0.3, full + 0.45)} w={7} />;
      })}
    </Scene>
  );
};

/** «Бьёте в одну точку»: стрелы одна за другой в центр мишени. */
const Target = () => {
  const t = useT();
  const hits = [12.52, 12.87, 13.1, 13.42];
  const last = at(t, hits).pop();
  const kick = last ? ring(t - last, 7, 40, 11) : 0;
  const [cx, cy] = [212, 430];
  return (
    <Scene a={11.95} b={14.5}>
      <g transform={`rotate(${kick * 0.5} ${cx} ${cy + 110}) translate(${kick} 0)`}>
        <Draw k="ta" p={u(t, 11.97, 12.36)} w={8} list={[oval(cx, cy, 116), oval(cx, cy, 74), oval(cx, cy, 32)]} />
        {hits.map((h, i) => {
          const deg = [212, 148, 262, 104][i];
          const [dx, dy] = [Math.cos((deg * Math.PI) / 180), Math.sin((deg * Math.PI) / 180)];
          const go = u(t, h - 0.13, h);
          if (go <= 0) return null;
          const away = 330 * (1 - go);
          const quiver = ring(t - h, 9, 62, 10);
          const n = [-dy, dx];
          const p = (s: number, side = 0): Pt => [cx + (i - 1.5) * 4 + dx * (away + s) + n[0] * (side + (quiver * s) / 130), cy + (i % 2) * 6 + dy * (away + s) + n[1] * (side + (quiver * s) / 130)];
          return (
            <g key={h}>
              <Ink k={`ar${i}`} pts={[p(0), p(66), p(130)]} smooth w={7} />
              <Ink k={`ah${i}`} pts={[p(20, 11), p(0), p(20, -11)]} w={7} />
              <Ink k={`af${i}`} pts={[p(130, 13), p(112), p(130, -13)]} w={6} />
              <Ink k={`ag${i}`} pts={[p(114, 13), p(96), p(114, -13)]} w={6} />
            </g>
          );
        })}
      </g>
    </Scene>
  );
};

/** «Из раза в раз постоянные действия»: капля камень точит, последняя раскалывает. */
const Drops = () => {
  const t = useT();
  const hits = [16.98, 17.42, 17.64, 17.9, 18.28];
  const n = at(t, hits);
  const depth = 6 + 9 * n.reduce((s, h) => s + out(u(t, h, h + 0.08)), 0);
  const split = 13 * out(u(t, 18.36, 18.6)) + (t > 18.36 ? ring(t - 18.36, 3, 40, 9) : 0);
  const [cx, top, bot] = [908, 470, 582];
  const half = (s: number): Pt[] => [[cx + s * 1, top + depth], [cx + s * 13, top + depth * 0.55], [cx + s * 24, top + 2], [cx + s * 58, top - 5], [cx + s * 84, top + 34], [cx + s * 90, bot - 22], [cx + s * 74, bot], [cx + s * 4, bot + 1]];
  return (
    <Scene a={16.5} b={19}>
      {[-1, 1].map((s) => (
        <g key={s} transform={`translate(${s * split} 0) rotate(${s * split * 0.45} ${cx + s * 80} ${bot})`}>
          <Ink k={`st${s}`} pts={half(s)} smooth p={u(t, 16.5, 16.85)} w={8} />
          {split > 0.5 ? <Ink k={`cr${s}`} pts={[[cx + s, top + depth], [cx + 8, top + 66], [cx - 7, top + 84], [cx + s * 4, bot]]} w={6} /> : null}
        </g>
      ))}
      {split < 0.5 && t > 18.28 ? <Ink k="cc" pts={[[cx, top + depth], [cx + 8, top + 66], [cx - 7, top + 84], [cx, bot]]} p={u(t, 18.28, 18.37)} w={6} /> : null}
      {hits.map((h, i) => {
        const f = u(t, h - 0.24, h);
        const s = t - h;
        const y = mix(268, top + 6 + 9 * i, f * f);
        return (
          <g key={h}>
            {f > 0 && f < 1 ? <Ink k={`dr${i}`} pts={[[cx, y - 34], [cx + 13, y - 10], [cx, y], [cx - 13, y - 10], [cx, y - 34]]} smooth w={6} fill="#fff" /> : null}
            {s >= 0 && s < 0.26 ? [-1, -0.4, 0.4, 1].map((k) => {
              const px = cx + k * 190 * s * (0.9 + 0.2 * Math.abs(k));
              const py = top - 330 * s + 1150 * s * s;
              return <Ink key={k} k={`sp${k}`} pts={[[px, py], [px + k * 7, py - 9 + 60 * s]]} w={6.5} o={1 - u(s, 0.17, 0.26)} />;
            }) : null}
          </g>
        );
      })}
    </Scene>
  );
};

/** «Как снежный ком накапливается ваш потенциал... выстреливает»: катится за головой, растёт и улетает. */
const Snow = () => {
  const t = useT();
  const frame = useCurrentFrame();
  const [show, roll, stop, launch] = [19.85, 20.15, 23.35, 23.9];
  const slope = (x: number) => 318 + (x - 70) * 0.165 + 9 * Math.sin(x / 95);
  const run = (s: number) => u(s, roll, stop) ** 1.75;
  const X = (s: number) => 98 + 822 * run(s) - 26 * io(u(s, launch - 0.3, launch - 0.03));
  const R = (s: number) => 15 + 71 * run(s) ** 0.85;
  let turn = 0;
  for (let s = roll; s < Math.min(t, launch); s += 1 / 30) turn += (X(s + 1 / 30) - X(s)) / R(s);
  const fly = Math.max(0, t - launch) / 0.3;
  const r = R(t);
  const [x, y] = [X(t) + 330 * fly ** 1.7, slope(X(t)) - r - 520 * fly ** 1.5];
  const k = u(r, 15, 86);
  const N = Math.round(34 + 110 * k);
  const pts: Pt[] = Array.from({ length: N }, (_, i) => {
    const a = (i / (N - 1)) * (2.4 + 2.4 * k) * Math.PI * 2;
    const q = r * (0.1 + (0.88 * i) / (N - 1)) * (1 + 0.05 * k * Math.sin(a * 1.37));
    return [q * Math.cos(a), q * Math.sin(a)];
  });
  const squash = 0.14 * io(u(t, launch - 0.3, launch - 0.03)) * (1 - u(t, launch, launch + 0.05));
  const hill: Pt[] = Array.from({ length: 22 }, (_, i) => [62 + i * 45, slope(62 + i * 45)]);
  const speed = t > roll + 1.2 && fly === 0 ? u(t, roll + 1.2, roll + 2.4) * (1 - u(t, stop - 0.15, stop + 0.1)) : 0;
  return (
    <Scene a={show} b={24.32}>
      <Ink k="hill" pts={hill} smooth p={u(t, show, show + 0.45)} from={u(t, launch + 0.05, launch + 0.38)} w={7} />
      {fly < 1.4 ? (
        <g transform={`translate(${x} ${y + squash * r}) scale(${1 + squash * 0.6 - 0.12 * Math.min(1, fly * 3)} ${1 - squash + 0.12 * Math.min(1, fly * 3)}) rotate(${(turn * 180) / Math.PI})`}>
          <Ink k={`ball${Math.floor(frame / 4) % 3}`} pts={pts} smooth p={u(t, show + 0.1, show + 0.3)} w={mix(6, 7.5, k)} j={0.8} />
        </g>
      ) : null}
      {speed > 0 ? [0, 1, 2].map((i) => <Ink key={i} k={`sw${i}`} pts={[[x - r - 16, y - r * 0.6 + i * r * 0.5], [x - r - 16 - speed * (50 + 22 * ((i + 1) % 3)), y - r * 0.6 + i * r * 0.5 - 7]]} w={6} o={0.9} />) : null}
      {fly > 0 && fly < 1.4 ? [-34, 0, 34].map((i) => <Ink key={i} k={`fl${i}`} pts={[[x - 30 + i, y + r + 14 + Math.abs(i) * 0.3], [x - 80 + i, y + r + 110 + Math.abs(i) * 0.3]]} w={6} />) : null}
    </Scene>
  );
};

/** «Никакой магии нет»: палочка стучит по шляпе, а оттуда вылетает муха. */
const Hat = () => {
  const t = useT();
  const taps = [25.32, 25.55];
  const wave = taps.reduce((s, h) => s + Math.max(0, 1 - Math.abs(t - h + 0.07) / 0.1), 0);
  const away = io(u(t, 25.68, 25.9));
  const last = at(t, taps).pop();
  const bump = last ? ring(t - last, 7, 45, 14) : 0;
  const m = u(t, 25.75, 26.85);
  const fly: Pt = [205 + 80 * Math.sin(m * 11) * m, 440 - 185 * out(m)];
  const flap = Math.sin(t * 95) > 0 ? 1 : 0.45;
  return (
    <Scene a={24.65} b={26.9}>
      <g transform={`translate(0 ${bump}) rotate(${bump * 0.4} 205 600)`}>
        <Draw k="hat" p={u(t, 24.67, 25.08)} w={8} list={[oval(205, 450, 116, 25), [[128, 460], [138, 530], [132, 604], [170, 618], [236, 619], [280, 604], [274, 530], [283, 460]], [[136, 496], [204, 512], [277, 495]]]} />
      </g>
      {t > 25.02 && away < 1 ? (
        <g opacity={1 - away} transform={`translate(${-30 * away} ${-50 * away}) rotate(${-30 + 42 * wave} 90 300)`}>
          <Ink k="wa" pts={[[92, 300], [236, 350]]} p={u(t, 25.02, 25.16)} w={11} />
          <Ink k="wb" pts={[[212, 342], [236, 350]]} p={u(t, 25.12, 25.18)} w={16} />
        </g>
      ) : null}
      {m > 0 && m < 1 ? (
        <g>
          <Ink k="tr" pts={Array.from({ length: 12 }, (_, i) => { const q = Math.max(0, m - i * 0.02); return [205 + 80 * Math.sin(q * 11) * q, 440 - 185 * out(q)] as Pt; })} smooth w={3.5} o={0.55} />
          <g transform={`translate(${fly[0]} ${fly[1]}) rotate(${20 * Math.cos(m * 11)})`}>
            <Ink k="mu" pts={oval(0, 0, 9, 14)} smooth w={6} fill="#fff" />
            <Ink k="wl" pts={oval(-17 * flap, -9, 15 * flap, 10)} smooth w={5} />
            <Ink k="wr" pts={oval(17 * flap, -9, 15 * flap, 10)} smooth w={5} />
          </g>
        </g>
      ) : null}
    </Scene>
  );
};

/** «Критическая масса действий, времени и опыта»: банка наполняется и переполняется. */
const JAR = (() => {
  const slots: Pt[] = [];
  for (let row = 0; row < 8; row++) for (let i = 0; i < (row % 2 ? 3 : 4); i++) slots.push([851 + (row % 2 ? 19 : 0) + i * 38, 556 - row * 32.5]);
  const start = (i: number) => 27.35 + 2.0 * (i / 27) ** 0.82;
  return slots.map((s, i) => ({ s, land: start(i) + 0.24 }));
})();
const Jar = () => {
  const t = useT();
  const [L, R, top, bot] = [822, 994, 318, 582];
  const over = 29.62;
  const shake = 3 * u(t, 29.2, 29.6) * Math.sin(t * 70);
  return (
    <Scene a={26.95} b={30.06}>
      <g transform={`translate(${shake} 0)`}>
        <Draw k="jar" p={u(t, 26.97, 27.35)} w={8} smooth={false} list={[[[L + 14, top - 18], [L + 15, top], [L, top + 26], [L + 2, bot - 12], [L + 14, bot], [R - 14, bot], [R - 1, bot - 12], [R, top + 26], [R - 15, top], [R - 14, top - 18]], [[L + 6, top - 20], [R - 6, top - 22]]]} />
        {JAR.map(({ s, land }, i) => {
          const f = u(t, land - 0.24, land);
          if (f <= 0) return null;
          const y = mix(252, s[1], f * f) - Math.abs(ring(t - land, 7, 26, 13));
          return <Ink key={i} k={`b${i}`} pts={oval(s[0], y, 15.5, 15.5, i * 40, 372, 9)} smooth w={5.5} j={0.9} />;
        })}
      </g>
      {[-1, 1, -0.7, 0.75, -1.1, 1.1].map((k, i) => {
        const s = t - over + 0.24 - i * 0.045;
        if (s < 0) return null;
        return <Ink key={i} k={`o${i}`} pts={oval(908 + Math.sign(k) * 30 + k * 150 * s, 300 - 300 * s + 1500 * s * s, 15.5, 15.5, 0, 372, 9)} smooth w={5.5} j={0.9} />;
      })}
    </Scene>
  );
};

/** «Занимали много времени... очень быстро»: стрелки будильника разгоняются, он дребезжит. */
const Alarm = () => {
  const t = useT();
  const s = Math.max(0, t - 31.45);
  const rev = 0.12 * s + 0.115 * s ** 4;
  const fast = u(t, 32.9, 33.6);
  const [cx, cy, r] = [210, 445, 108];
  const shake = 7 * fast * Math.sin(t * 90);
  const hand = (k: string, turn: number, len: number, w: number, o = 1) => {
    const a = turn * Math.PI * 2;
    return <Ink key={k} k={k} pts={[[cx, cy], [cx + len * Math.sin(a), cy - len * Math.cos(a)]]} w={w} o={o} p={u(t, 31.3, 31.45)} />;
  };
  return (
    <Scene a={30.85} b={34.1}>
      <g transform={`translate(${shake} ${-Math.abs(shake) * 0.8}) rotate(${shake * 0.7} ${cx} ${cy})`}>
        <Draw k="al" p={u(t, 30.87, 31.35)} w={8} list={[oval(cx, cy, r), [[cx - 98, cy - 74], [cx - 96, cy - 112], [cx - 62, cy - 124], [cx - 40, cy - 104], [cx - 98, cy - 74]], [[cx + 98, cy - 74], [cx + 96, cy - 112], [cx + 62, cy - 124], [cx + 40, cy - 104], [cx + 98, cy - 74]], [[cx - 66, cy + 88], [cx - 88, cy + 126]], [[cx + 66, cy + 88], [cx + 88, cy + 126]]]} />
        {[0, 1, 2, 3].map((i) => <Ink key={i} k={`ti${i}`} pts={[[cx + 92 * Math.sin((i * Math.PI) / 2), cy - 92 * Math.cos((i * Math.PI) / 2)], [cx + 78 * Math.sin((i * Math.PI) / 2), cy - 78 * Math.cos((i * Math.PI) / 2)]]} w={6} p={u(t, 31.2, 31.35)} />)}
        {fast > 0 ? [1, 2, 3, 4].map((i) => hand(`gh${i}`, rev - i * 0.035, 74, 6, (0.5 * fast) / i)) : null}
        {hand("mi", rev, 76, 8)}
        {hand("ho", 0.3 + rev / 6, 48, 9)}
      </g>
      {fast > 0.3 ? [-1, 1].flatMap((k) => [0, 1].map((i) => <Ink key={`${k}${i}`} k={`rg${k}${i}${Math.floor(t * 15) % 2}`} pts={oval(cx, cy - 10, 146 + i * 20, 146 + i * 20, k < 0 ? 196 : -34, 18, 4)} smooth w={6} o={Math.floor(t * 15) % 2 === i ? 1 : 0.35} />)) : null}
    </Scene>
  );
};

/** «Случайные связи»: россыпь точек за спиной собирается в одно сердце. */
const Heart = () => {
  const t = useT();
  const n = 14;
  const home = Array.from({ length: n }, (_, i): Pt => {
    const a = ((i + 0.5) / n) * Math.PI * 2;
    return [592 + 25 * 16 * Math.sin(a) ** 3, 560 - 24 * (13 * Math.cos(a) - 5 * Math.cos(2 * a) - 2 * Math.cos(3 * a) - Math.cos(4 * a))];
  });
  const g = io(u(t, 35.25, 35.68));
  const pulse = 1 + 0.045 * Math.max(0, Math.sin(u(t, 36.1, 36.35) * Math.PI));
  const dots = home.map(([x, y], i): Pt => {
    const [ox, oy] = [(random(`hx${i}`) - 0.5) * 230, (random(`hy${i}`) - 0.5) * 210];
    const drift = 6 * Math.sin(t * 3 + i * 2) * (1 - g);
    return [Math.min(985, Math.max(95, mix(x + ox, x, g) + drift)), Math.max(268, mix(y + oy, y, g))];
  });
  return (
    <Scene a={34.35} b={36.6}>
      <g transform={`translate(592 520) scale(${pulse}) translate(-592 -520)`}>
        {dots.map((p, i) => {
          const q = dots[(i + 1) % n];
          return <Ink key={`l${i}`} k={`hl${i}`} pts={[p, q]} p={u(t, 35.66 + i * 0.026, 35.74 + i * 0.026)} w={7} />;
        })}
        {dots.map((p, i) => <Ink key={i} k={`hd${i}`} pts={oval(p[0], p[1], 10, 10, 0, 372, 8)} smooth w={6} fill="#fff" p={u(t, 34.4 + ((i * 5) % n) * 0.05, 34.5 + ((i * 5) % n) * 0.05)} />)}
      </g>
    </Scene>
  );
};

/** «Мозг перепрограммировался, создались новые нейронные связи»: старые связи рвутся, новые прорастают и бегут сигналы. */
const Brain = () => {
  const t = useT();
  const f = ([x, y]: Pt): Pt => [78 + x * 1.3, 292 + y * 1.3];
  const L: Pt[] = [[98, 32], [70, 14], [42, 28], [34, 54], [12, 72], [14, 108], [30, 126], [36, 158], [68, 172], [98, 156], [98, 32]];
  const Rr: Pt[] = [[100, 32], [130, 14], [158, 28], [166, 54], [188, 72], [186, 108], [170, 126], [164, 158], [132, 172], [102, 156]];
  const N: Pt[] = ([[62, 48], [40, 92], [70, 124], [98, 84], [138, 46], [160, 96], [128, 134]] as Pt[]).map(f);
  const old = [[0, 1], [1, 2], [4, 5]];
  const fresh = [[0, 3], [3, 4], [3, 2], [2, 6], [6, 5], [5, 3], [1, 0], [4, 5]];
  const snap = 40.9;
  return (
    <Scene a={39.1} b={43.05}>
      <g transform={`translate(${ring(t - snap, 6, 48, 8)} 0)`}>
        <Draw k="br" p={u(t, 39.12, 39.7)} w={8} list={[L.map(f), Rr.map(f)]} />
        {N.map(([x, y], i) => {
          const on = u(t, 41.4 + i * 0.13, 41.5 + i * 0.13);
          return <Ink key={i} k={`no${i}`} pts={oval(x, y, 9 + 4 * on, 9 + 4 * on, 0, 372, 8)} smooth w={5.5} p={u(t, 39.65 + i * 0.05, 39.8 + i * 0.05)} fill={on > 0.5 ? "#fff" : undefined} />;
        })}
        {old.map(([a, b], i) => {
          const m: Pt = [(N[a][0] + N[b][0]) / 2, (N[a][1] + N[b][1]) / 2];
          const back = out(u(t, snap + i * 0.08, snap + 0.2 + i * 0.08));
          const p = u(t, 40.05 + i * 0.1, 40.25 + i * 0.1);
          return [a, b].map((e) => <Ink key={`${i}${e}`} k={`ol${i}${e}`} pts={[N[e], [mix(N[e][0], m[0], 0.5), mix(N[e][1], m[1], 0.5) + 14 * back], m]} smooth p={p * (1 - back)} w={6} />);
        })}
        {fresh.map(([a, b], i) => {
          const s = 41.35 + i * 0.13;
          const [A, B] = [N[a], N[b]];
          const run = (t - s - 0.2) * 1.9;
          const q = run - Math.floor(run);
          return (
            <g key={i}>
              <Ink k={`fr${i}`} pts={[A, B]} p={io(u(t, s, s + 0.2))} w={6} />
              {run > 0 ? <Ink k={`si${i}`} pts={[[mix(A[0], B[0], q), mix(A[1], B[1], q)], [mix(A[0], B[0], Math.min(1, q + 0.16)), mix(A[1], B[1], Math.min(1, q + 0.16))]]} w={14} /> : null}
            </g>
          );
        })}
      </g>
    </Scene>
  );
};

/** «Притягивать в свою жизнь обстоятельства»: магнит собирает гайку, ключ, монету и скрепку. */
const Magnet = () => {
  const t = useT();
  const things = [
    { land: 45.25, to: [866, 372] as Pt, art: [[[-24, 0], [-12, -21], [12, -21], [24, 0], [12, 21], [-12, 21], [-24, 0]], oval(0, 0, 9)] as Pt[][], sm: false },
    { land: 45.72, to: [950, 366] as Pt, art: [oval(-16, 0, 14), [[-2, 0], [32, 0], [32, 12]], [[20, 0], [20, 10]]] as Pt[][], sm: false },
    { land: 46.1, to: [905, 338] as Pt, art: [oval(0, 0, 22), oval(0, 0, 13)] as Pt[][], sm: true },
    { land: 46.5, to: [856, 322] as Pt, art: [[[-24, 6], [18, 6], [26, -2], [18, -10], [-18, -10], [-26, -2], [-18, 13], [12, 13]]] as Pt[][], sm: true },
  ];
  const clank = things.reduce((s, x) => s + ring(t - x.land, 7, 52, 12), 0);
  const [cx, y] = [907, 400];
  return (
    <Scene a={44.65} b={47.15}>
      <g transform={`translate(${clank} ${Math.abs(clank) * 0.4}) rotate(${clank * 0.6} ${cx} 560)`}>
        <Draw k="ma" p={u(t, 44.67, 45)} w={8} list={[[[cx - 84, y], [cx - 84, y + 88], [cx - 52, y + 146], [cx, y + 164], [cx + 52, y + 146], [cx + 84, y + 88], [cx + 84, y]], [[cx - 38, y], [cx - 38, y + 84], [cx - 22, y + 108], [cx, y + 116], [cx + 22, y + 108], [cx + 38, y + 84], [cx + 38, y]], [[cx - 84, y], [cx - 38, y]], [[cx + 84, y], [cx + 38, y]], [[cx - 84, y + 36], [cx - 38, y + 36]], [[cx + 84, y + 36], [cx + 38, y + 36]]]} />
        {things.map((x, i) => {
          const f = u(t, x.land - 0.62, x.land);
          if (f <= 0) return null;
          const g = f ** 2.3;
          const px = mix(-60, x.to[0], g);
          const py = mix(300 + (i % 2) * 34, x.to[1], g ** 3) - 26 * Math.sin(g * Math.PI);
          return (
            <g key={i} transform={`translate(${px} ${py}) rotate(${(1 - g) * (i % 2 ? -420 : 360) + [12, -34, 0, 24][i]})`}>
              {x.art.map((pts, m) => <Ink key={m} k={`th${i}${m}`} pts={pts} smooth={x.sm || pts.length > 9} w={6.5} j={0.8} />)}
            </g>
          );
        })}
      </g>
    </Scene>
  );
};

/** «Видеть возможности там, где раньше прошли просто мимо»: дверь приоткрывается, льётся свет, человечек идёт мимо. */
const Door = () => {
  const t = useT();
  const open = 1 - Math.exp(-Math.max(0, t - 47.8) * 7) * Math.cos(Math.max(0, t - 47.8) * 14);
  const [x, y, w, h] = [112, 288, 128, 250];
  const e = x + w * (1 - 0.52 * open);
  const d = 26 * open;
  const go = u(t, 48.55, 49.55);
  const glow = 0.85 + 0.15 * Math.sin(t * 16);
  return (
    <Scene a={47.3} b={49.68}>
      <Draw k="do" p={u(t, 47.32, 47.7)} w={8} smooth={false} list={[[[x, y + h], [x, y], [x + w, y], [x + w, y + h]], [[x - 26, y + h + 2], [x + w + 30, y + h + 2]]]} />
      <Ink k="dp" pts={[[x, y + 2], [e, y + d], [e, y + h + d], [x, y + h]]} p={u(t, 47.6, 47.78)} w={7} fill="#050505" />
      <Ink k="dk" pts={oval(e - 15, y + 132 + d * 0.6, 5, 5, 0, 372, 7)} smooth w={5} p={u(t, 47.7, 47.78)} />
      {open > 0.15 ? [0, 1, 2, 3, 4, 5].map((i) => {
        const a = ((-46 + i * 20) * Math.PI) / 180;
        const s: Pt = [x + w - 14, y + 74 + i * 24];
        const len = (74 + 16 * (i % 2)) * glow;
        return <Ink key={i} k={`li${i}`} pts={[[s[0] + 26 * Math.cos(a), s[1] + 26 * Math.sin(a)], [s[0] + len * Math.cos(a), s[1] + len * Math.sin(a)]]} p={out(u(t, 47.9 + i * 0.05, 48.15 + i * 0.05))} w={7} />;
      }) : null}
      {go > 0 && go < 1 ? <Man x={mix(82, 262, go)} y={656 - Math.abs(Math.sin(go * 17)) * 5} h={100} arms={16} legs={8} swing={26 * Math.sin(go * 17)} lean={5} /> : null}
    </Scene>
  );
};

/** «Если хакнуть»: ключ входит в замок, поворачивается, дужка отскакивает. */
const Lock = () => {
  const t = useT();
  const inn = io(u(t, 52.72, 52.98));
  const turn = io(u(t, 53.08, 53.26));
  const pop = t > 53.28 ? 34 * (1 - Math.exp(-(t - 53.28) * 16) * Math.cos((t - 53.28) * 26)) : 0;
  const [cx, y] = [905, 404];
  const hit = ring(t - 53.28, 7, 46, 9);
  const ky = mix(716, 556, inn);
  const flat = Math.cos(turn * Math.PI * 0.92);
  return (
    <Scene a={52.05} b={54.1}>
      <g transform={`translate(${hit} 0)`}>
        <g transform={`rotate(${pop * 0.75} ${cx + 48} ${y})`}>
          <Ink k="du" pts={[[cx - 48, y - pop], [cx - 48, y - 42 - pop], [cx - 30, y - 84 - pop], [cx, y - 96 - pop], [cx + 30, y - 84 - pop], [cx + 48, y - 42 - pop], [cx + 48, y + 2]]} smooth p={u(t, 52.07, 52.3)} w={10} />
        </g>
        <Draw k="lo" p={u(t, 52.25, 52.55)} w={8} smooth={false} list={[[[cx - 78, y], [cx + 78, y - 2], [cx + 80, y + 124], [cx - 80, y + 126], [cx - 78, y]]]} />
        <Ink k="kh" pts={oval(cx, y + 52, 13)} smooth p={u(t, 52.5, 52.6)} w={7} />
        <Ink k="kl" pts={[[cx, y + 66], [cx, y + 90]]} p={u(t, 52.55, 52.62)} w={9} />
        {inn > 0 ? (
          <g transform={`translate(${cx} ${ky}) scale(${Math.abs(flat) < 0.18 ? 0.18 : flat} 1)`}>
            <Ink k="k1" pts={[[0, -22], [0, 40]]} w={9} />
            <Ink k="k2" pts={oval(0, 66, 28, 26)} smooth w={8} />
            <Ink k="k3" pts={oval(0, 66, 10, 9)} smooth w={6} />
          </g>
        ) : null}
      </g>
    </Scene>
  );
};

/** «Те самые пресловутые квантовые скачки»: тот же человечек разбегается и перелетает через голову. */
const Leap = () => {
  const t = useT();
  const run = u(t, 55.15, 55.95);
  const f = u(t, 56.05, 56.74);
  const crouch = io(u(t, 55.88, 56.0)) * (1 - u(t, 56.02, 56.08));
  const land = t - 56.74;
  const pos = (q: number): Pt => [mix(190, 925, q), mix(690, 560, q) - 4 * 285 * q * (1 - q)];
  const [x, y] = f > 0 ? pos(f) : [mix(92, 190, io(run)), 690 - Math.abs(Math.sin(run * 20)) * 10];
  const tail = Math.max(0, f - 0.5);
  const squash = crouch * 0.3 + (land > 0 ? 0.28 * Math.exp(-land * 14) * Math.cos(land * 26) : 0);
  const trail: Pt[] = Array.from({ length: 16 }, (_, i) => { const q = mix(tail, f * 0.97, i / 15); const p = pos(q); return [p[0], p[1] - 55]; });
  return (
    <Scene a={55.05} b={57.3}>
      {f > 0.05 && land < 0.2 ? <Ink k="lt" pts={trail} smooth w={5} o={0.65 * (1 - u(land, 0, 0.2))} /> : null}
      <g transform={`translate(${x} ${y}) scale(${(1 + squash * 0.5) * out(u(t, 55.05, 55.2))} ${(1 - squash) * out(u(t, 55.05, 55.2))}) translate(${-x} ${-y})`}>
        <Man x={x} y={y} h={124} w={7.5} arms={f > 0 ? (land > 0 ? 146 + 9 * Math.sin(t * 28) : 128) : 24} legs={f > 0 && f < 1 ? 46 : 14} swing={f > 0 ? 0 : 34 * Math.sin(run * 20) * (1 - u(t, 55.86, 55.95))} lean={f > 0 ? 0 : 9} turn={f > 0 && f < 1 ? 360 * io(f) : 0} />
      </g>
    </Scene>
  );
};

/** Кадры, где рисунок за ведущей: на них нужна вырезка cut-person.py. */
export const BEHIND: [number, number][] = [[66, 84], [508, 538], [594, 730], [866, 902], [1030, 1098]];

const Me = ({ dir, behind }: { dir: string; behind: [number, number][] }) => {
  const frame = useCurrentFrame();
  if (!behind.some(([a, b]) => frame >= a && frame < b)) return null;
  return <Img src={staticFile(`${dir}/${String(frame).padStart(4, "0")}.png`)} style={{ position: "absolute", width: 1080, height: 1920 }} />;
};

/** v5: мемы в основе (3,62-6,63; 16,95-19,77; 31,1-34), плюшевый заголовок на первой фразе, рисунки 50%. */
const BEHIND_MEMES: [number, number][] = [[0, 61], ...BEHIND.filter(([a]) => a !== 508), [1678, 1708]];

export const KvantReel = ({ dir, person = true, memes = false, ink = 0.7, ig = false }: { ig?: boolean; dir: string; person?: boolean; memes?: boolean; ink?: number }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(`${dir}/base.mp4`)} muted />
    <Html5Audio src={staticFile(`${dir}/base.mp4`)} />
    <Clock>
      <div style={ig ? IG_FRAME : undefined}>
      {memes ? (
        <>
          <PlushTitle dir={`${dir}/abc/t2`} sizes={[[189, 244], [192, 244], [204, 244], [178, 244], [192, 244], [194, 244]]} size={172} cx={540} cy={366} k={0.36} from={0} to={2.02} early={0.25} />
          <PlushTitle dir={`${dir}/abc/t1`} sizes={[[192, 244], [189, 244], [204, 244], [193, 244], [174, 244], [206, 244], [189, 244], [229, 244], [176, 244]]} size={172} cx={540} cy={284} k={0.36} from={0} to={2.02} early={0.35} step={0.04} />
        </>
      ) : null}
      <Page ink={ink}>
        <Earth />
        {memes ? null : <Drops />}
        <Snow />
        <Jar />
        <Heart />
        <Leap />
      </Page>
      </div>
      {person ? <Me dir={`${dir}/me`} behind={memes ? BEHIND_MEMES : BEHIND} /> : null}
      <div style={ig ? IG_FRAME : undefined}>
      <Page ink={ink}>
        {memes ? null : <Portals />}
        {memes ? null : <Feed />}
        <Battery />
        <Target />
        <Hat />
        {memes ? null : <Alarm />}
        <Brain />
        <Magnet />
        <Door />
        <Lock />
      </Page>
      </div>
    </Clock>
  </AbsoluteFill>
);
