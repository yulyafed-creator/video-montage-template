import React from "react";
import {
  AbsoluteFill,
  Easing,
  Freeze,
  Interactive,
  Sequence,
  continueRender,
  delayRender,
  interpolate,
  random,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { ASTRO as A } from "./preset";

// Стиль «Астро»: динамичная говорящая голова + вставки-карточки в эстетике
// астро-сторис. Ролик описывается данными (cuts, captions, inserts), компонент
// только показывает. Тайминги — секунды смонтированной шкалы.

if (typeof document !== "undefined") {
  const handle = delayRender("Шрифты «Астро»");
  const CYR = "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116";
  const LAT = "U+0000-00FF,U+2000-206F";
  const faces: [string, string, string, string?][] = [
    ["AstroSerif", "playfair-display-cyrillic-400-normal.woff2", CYR],
    ["AstroSerif", "playfair-display-latin-400-normal.woff2", LAT],
    ["AstroScript", "marck-script-cyrillic-400-normal.woff2", CYR],
    ["AstroScript", "marck-script-latin-400-normal.woff2", LAT],
    ["AstroSans", "montserrat-cyrillic-500-normal.woff2", CYR, "500"],
    ["AstroSans", "montserrat-latin-500-normal.woff2", LAT, "500"],
  ];
  Promise.allSettled(
    faces.map(([family, file, unicodeRange, weight]) =>
      new FontFace(family, `url(${staticFile(`fonts/${file}`)})`, { unicodeRange, weight: weight ?? "400" })
        .load()
        .then((face) => document.fonts.add(face)),
    ),
  ).finally(() => continueRender(handle));
}

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const ease = (t: number, a: number, b: number) => interpolate(t, [a, b], [0, 1], { ...clamp, easing: EASE });

export type AstroFraming = Record<"far" | "mid", { zoom: number; focus: readonly [number, number] }>;
/** Монтаж: план лица (толчок крупности на смене) или вставка. orbitAt — золотая орбита вокруг головы. */
export type AstroCut = { at: number; face?: "far" | "mid"; insert?: string; orbit?: boolean };
/** small — одна разреженная строка; big — подпись + крупное слово + рукописный акцент;
 *  plate — фраза журнальным шрифтом на бордовой плашке. */
export type AstroCaption = { from: number; to: number; kind: "small" | "big" | "plate"; label?: string; big?: string; script?: string; scriptAt?: number };
/** Точка списка или планета орбиты: текст и время появления. */
export type AstroItem = { text: string; at: number };
export type AstroInsert =
  | { kind: "orbit"; label?: string; items: AstroItem[]; title?: AstroItem; subtitle?: AstroItem }
  | { kind: "list"; label: string; title: AstroItem; script?: AstroItem; items: AstroItem[]; media?: { file: string; size: [number, number]; parts: { from: number; src: number }[] } }
  | { kind: "statement"; words: { text: string; at: number; style: "label" | "big" | "script" }[] }
  /** Бордовая карточка: номера в скобках, полароид с видео на скрепке, рваная записка. */
  | {
      kind: "points";
      label: string;
      title: AstroItem;
      script?: AstroItem;
      items: AstroItem[];
      note?: AstroItem;
      media?: { file: string; size: [number, number]; parts: { from: number; src: number }[] };
    }
  /** Лист бумаги на скрепках: строки по одной, ключевые — на бордовой плашке. */
  | { kind: "paper"; lines: { text: string; at: number; plate?: boolean; size?: number; style?: "serif" | "label" }[] };

export type AstroProps = {
  seconds: number;
  video: string;
  videoEnd: number;
  voice: string;
  music?: string;
  framing: AstroFraming;
  cuts: AstroCut[];
  captions: AstroCaption[];
  inserts: Record<string, AstroInsert>;
  /** Заголовок первого кадра: вверху, держится до смены сцены. */
  headline?: { from: number; to: number; label?: string; big: string; script?: string; scriptAt?: number };
  /** Круглая печать с бегущим по кругу текстом на планах лица. */
  stamp?: { text: string; from: number; to: number; at?: [number, number] };
  /** Центр головы в кадре (для орбиты вокруг головы). */
  head?: [number, number];
  textOnly?: boolean;
};

const shift = (zoom: number, [fx, fy]: readonly [number, number]) => {
  const cx = Math.min(1080 - 540 / zoom, Math.max(540 / zoom, fx));
  const cy = Math.min(1920 - 960 / zoom, Math.max(960 / zoom, fy));
  return { x: -zoom * (cx - 540), y: -zoom * (cy - 960) };
};

// ---------- линейная графика ----------

/** Мерцающие звёзды: позиции постоянные, яркость дышит. */
const Stars = ({ count, seed, color, area = [0, 0, 1080, 1920], t }: { count: number; seed: string; color: string; area?: number[]; t: number }) => (
  <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
    {Array.from({ length: count }, (_, i) => {
      const x = area[0] + random(`${seed}x${i}`) * (area[2] - area[0]);
      const y = area[1] + random(`${seed}y${i}`) * (area[3] - area[1]);
      const r = 1.2 + random(`${seed}r${i}`) * 2.2;
      const tw = 0.35 + 0.65 * Math.abs(Math.sin(t * (0.8 + random(`${seed}s${i}`) * 1.6) + i));
      const big = random(`${seed}b${i}`) > 0.85;
      return big ? (
        <path key={i} d={`M${x} ${y - 9}L${x + 2} ${y - 2}L${x + 9} ${y}L${x + 2} ${y + 2}L${x} ${y + 9}L${x - 2} ${y + 2}L${x - 9} ${y}L${x - 2} ${y - 2}Z`} fill={color} opacity={tw} />
      ) : (
        <circle key={i} cx={x} cy={y} r={r} fill={color} opacity={tw * 0.8} />
      );
    })}
  </svg>
);

/** Окружность, которая прорисовывается от 0 до 1. */
const DrawCircle = ({ cx, cy, r, p, color, width = 1.6, dash }: { cx: number; cy: number; r: number; p: number; color: string; width?: number; dash?: string }) => {
  const len = 2 * Math.PI * r;
  return dash ? (
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeDasharray={dash} opacity={p} />
  ) : (
    <circle cx={cx} cy={cy} r={r} fill="none" stroke={color} strokeWidth={width} strokeDasharray={len} strokeDashoffset={len * (1 - p)} transform={`rotate(-90 ${cx} ${cy})`} />
  );
};

/** Лучи солнца, вырастающие из центра. */
const Rays = ({ cx, cy, r1, r2, n, p, color, spin }: { cx: number; cy: number; r1: number; r2: number; n: number; p: number; color: string; spin: number }) => (
  <g transform={`rotate(${spin} ${cx} ${cy})`}>
    {Array.from({ length: n }, (_, i) => {
      const a = (i / n) * Math.PI * 2;
      const long = i % 2 === 0 ? 1 : 0.6;
      const e = r1 + (r2 - r1) * long * p;
      return <line key={i} x1={cx + Math.cos(a) * r1} y1={cy + Math.sin(a) * r1} x2={cx + Math.cos(a) * e} y2={cy + Math.sin(a) * e} stroke={color} strokeWidth={1.3} opacity={0.75} />;
    })}
  </g>
);

// ---------- лицо ----------

const Face = ({ video, videoEnd, framing, cuts, t }: Pick<AstroProps, "video" | "videoEnd" | "framing" | "cuts"> & { t: number }) => {
  const { fps } = useVideoConfig();
  const faces = cuts.filter((c) => c.face);
  const k = faces.reduce((found, c, i) => (c.at <= t ? i : found), 0);
  const cur = framing[faces[k].face ?? "far"];
  const prev = framing[faces[Math.max(0, k - 1)].face ?? "far"];
  const p = ease(t, faces[k].at, faces[k].at + A.punch);
  const mix = (a: number, b: number) => a + (b - a) * p;
  const z = mix(prev.zoom, cur.zoom) * (1 + 0.008 * Math.sin(t / 1.7));
  const { x, y } = shift(z, [mix(prev.focus[0], cur.focus[0]), mix(prev.focus[1], cur.focus[1])]);
  const style: React.CSSProperties = { width: 1080, height: 1920, objectFit: "cover", scale: String(z), translate: `${x}px ${y}px`, filter: A.grade };
  const end = Math.round(videoEnd * fps);
  if (!video) {
    return (
      <AbsoluteFill style={{ overflow: "hidden", background: `radial-gradient(ellipse 35% 22% at 46% 33%, #c7a58e, ${A.color.cream} 70%)` }}>
        <div style={{ position: "absolute", top: 380, width: "100%", textAlign: "center", fontFamily: A.font.sans, fontSize: 30, letterSpacing: A.caption.tracking, color: "rgba(60,40,30,.45)" }}>
          ЗДЕСЬ ВАШЕ ВИДЕО
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sequence durationInFrames={end}>
        <Video src={staticFile(video)} muted style={style} />
      </Sequence>
      <Sequence from={end}>
        <Freeze frame={end - 1}>
          <Video src={staticFile(video)} muted style={style} />
        </Freeze>
      </Sequence>
    </AbsoluteFill>
  );
};

/** Золотая орбита вокруг головы: прорисовывается, по ней бежит точка-планета, вокруг звёзды. */
const HeadOrbit = ({ start, t, center }: { start: number; t: number; center: [number, number] }) => {
  const p = ease(t, start, start + 0.9);
  const [cx, cy] = center;
  const a = (t - start) * 1.4;
  return (
    <AbsoluteFill style={{ pointerEvents: "none" }}>
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <g transform={`rotate(-12 ${cx} ${cy})`}>
          <ellipse cx={cx} cy={cy} rx={400} ry={150} fill="none" stroke={A.color.gold} strokeWidth={2} strokeDasharray={1800} strokeDashoffset={1800 * (1 - p)} opacity={0.9} />
          <circle cx={cx + Math.cos(a) * 400} cy={cy + Math.sin(a) * 150} r={10} fill={A.color.peach} opacity={p} />
        </g>
      </svg>
      <div style={{ opacity: p }}>
        <Stars count={14} seed="head" color={A.color.gold} area={[cx - 460, cy - 420, cx + 460, cy + 260]} t={t} />
      </div>
    </AbsoluteFill>
  );
};

// ---------- вставки ----------

const Iris = ({ start, t, children, bg }: { start: number; t: number; children: React.ReactNode; bg: string }) => {
  const r = interpolate(t, [start, start + A.iris], [0, 120], { ...clamp, easing: Easing.inOut(Easing.cubic) });
  return <AbsoluteFill style={{ background: bg, clipPath: `circle(${r}% at 50% 48%)` }}>{children}</AbsoluteFill>;
};

const Label = ({ text, p, color, size = A.caption.label, style }: { text: string; p: number; color: string; size?: number; style?: React.CSSProperties }) => (
  <div style={{ fontFamily: A.font.sans, fontWeight: 500, fontSize: size, letterSpacing: A.caption.tracking, textTransform: "uppercase", color, opacity: p, translate: `0 ${(1 - p) * 12}px`, ...style }}>{text}</div>
);

const Serif = ({ text, p, color, size, style }: { text: string; p: number; color: string; size: number; style?: React.CSSProperties }) => (
  <div
    style={{
      fontFamily: A.font.serif,
      fontSize: size,
      lineHeight: 1.02,
      textTransform: "uppercase",
      letterSpacing: "-0.01em",
      color,
      opacity: p,
      scale: String(1.12 - 0.12 * p),
      filter: p < 1 ? `blur(${(1 - p) * 10}px)` : undefined,
      ...style,
    }}
  >
    {text}
  </div>
);

/** Рукописное слово «пишется» слева направо. */
const Script = ({ text, p, color, size, style }: { text: string; p: number; color: string; size: number; style?: React.CSSProperties }) => (
  <div style={{ fontFamily: A.font.script, fontSize: size, lineHeight: 1, color, clipPath: `inset(-20% ${(1 - p) * 100}% -20% -5%)`, ...style }}>{text}</div>
);

const OrbitInsert = ({ ins, t, start }: { ins: Extract<AstroInsert, { kind: "orbit" }>; t: number; start: number }) => {
  const cx = 540;
  const cy = 830;
  const rings = [ease(t, start + 0.1, start + 0.9), ease(t, start + 0.3, start + 1.2), ease(t, start + 0.5, start + 1.5)];
  // Круги крупнее: подписи планет помещаются, лучи остаются в кадре.
  const radii = [220, 345, 445];
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 70% 50% at 50% 45%, ${A.color.navyLight}, ${A.color.navy} 70%)` }} />
      <Stars count={70} seed="orbit" color={A.color.gold} area={[60, 250, 1020, 1400]} t={t} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        {radii.map((r, i) => (
          <DrawCircle key={i} cx={cx} cy={cy} r={r} p={rings[i]} color={A.color.gold} width={i === 1 ? 2 : 1.2} />
        ))}
        <Rays cx={cx} cy={cy} r1={radii[2] + 10} r2={radii[2] + 26} n={60} p={rings[2]} color={A.color.gold} spin={(t - start) * 6} />
        <circle cx={cx} cy={cy} r={46 * rings[0]} fill={A.color.peach} opacity={0.9} />
      </svg>
      {ins.label ? (
        <div style={{ position: "absolute", top: 330, width: "100%", textAlign: "center" }}>
          <Label text={ins.label} p={ease(t, start, start + 0.4)} color={A.color.gold} />
        </div>
      ) : null}
      {ins.items.map((item, i) => {
        // Планеты расходятся по средней орбите по кругу и медленно плывут.
        const a = -Math.PI / 2 + (i / ins.items.length) * Math.PI * 2 + (t - start) * 0.12;
        const p = ease(t, item.at, item.at + 0.35);
        // Подпись не выходит за безопасные поля: центр по X не дальше 360 от середины.
        const x = Math.min(cx + 360, Math.max(cx - 360, cx + Math.cos(a) * radii[1]));
        const y = cy + Math.sin(a) * radii[1];
        return (
          <div key={i} style={{ position: "absolute", left: x, top: y, translate: "-50% -50%", textAlign: "center", opacity: p, scale: String(0.6 + 0.4 * p) }}>
            <div style={{ width: 22, height: 22, margin: "0 auto 10px", borderRadius: 99, background: A.color.gold, boxShadow: `0 0 24px ${A.color.gold}` }} />
            <div style={{ fontFamily: A.font.sans, fontWeight: 500, fontSize: 30, letterSpacing: "0.12em", textTransform: "uppercase", color: A.color.text, whiteSpace: "nowrap" }}>{item.text}</div>
          </div>
        );
      })}
      {ins.title ? (
        <div style={{ position: "absolute", top: 1310, width: "100%", textAlign: "center" }}>
          {ins.subtitle ? <Label text={ins.subtitle.text} p={ease(t, ins.subtitle.at, ins.subtitle.at + 0.35)} color={A.color.gold} /> : null}
          <Serif text={ins.title.text} p={ease(t, ins.title.at, ins.title.at + 0.4)} color={A.color.text} size={70} style={{ marginTop: 6 }} />
        </div>
      ) : null}
    </AbsoluteFill>
  );
};

const ListInsert = ({ ins, t, start }: { ins: Extract<AstroInsert, { kind: "list" }>; t: number; start: number }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const arch = { left: 300, top: 300, w: 480, h: 560 };
  const parts = ins.media?.parts ?? [];
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 60% 30%, #fbf5ec, ${A.color.paper} 75%)` }}>
      <Stars count={20} seed="list" color={A.color.peach} area={[80, 260, 1000, 1350]} t={t} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <DrawCircle cx={arch.left + arch.w / 2} cy={arch.top + 240} r={330} p={ease(t, start + 0.1, start + 1.2)} color={A.color.peach} width={1.4} />
      </svg>
      {ins.media ? (
        <div style={{ position: "absolute", left: arch.left, top: arch.top, width: arch.w, height: arch.h, borderRadius: `${arch.w / 2}px ${arch.w / 2}px 18px 18px`, overflow: "hidden", boxShadow: "0 20px 50px rgba(80,50,30,.22)", opacity: ease(t, start + 0.15, start + 0.5) }}>
          {parts.map((part, i) => {
            const to = i + 1 < parts.length ? parts[i + 1].from : 999;
            const k = Math.max(arch.w / ins.media!.size[0], arch.h / ins.media!.size[1]);
            const w = ins.media!.size[0] * k;
            const h = ins.media!.size[1] * k;
            return (
              <Sequence key={i} from={f(part.from) - f(start)} durationInFrames={Math.max(1, f(Math.min(to, 999)) - f(part.from))} layout="none">
                <Video src={staticFile(ins.media!.file)} trimBefore={f(part.src)} muted style={{ position: "absolute", width: w, height: h, left: (arch.w - w) / 2, top: (arch.h - h) * 0.65, maxWidth: "none", filter: A.grade, scale: String(1.04 + 0.04 * ((t - part.from) / 3)) }} />
              </Sequence>
            );
          })}
        </div>
      ) : null}
      <div style={{ position: "absolute", left: 120, right: 120, top: 900, textAlign: "center" }}>
        <Label text={ins.label} p={ease(t, start, start + 0.4)} color={A.color.burgundy} />
        <Serif text={ins.title.text} p={ease(t, ins.title.at, ins.title.at + 0.4)} color={A.color.ink} size={88} style={{ marginTop: 14 }} />
        {ins.script ? <Script text={ins.script.text} p={ease(t, ins.script.at, ins.script.at + 0.6)} color={A.color.burgundy} size={56} style={{ marginTop: 4 }} /> : null}
      </div>
      <div style={{ position: "absolute", left: 300, top: 1150, width: 560 }}>
        <div style={{ position: "absolute", left: 7, top: 10, width: 2, height: (ins.items.length - 1) * 50 * ease(t, ins.items[0].at, ins.items[ins.items.length - 1].at), background: A.color.ink, opacity: 0.6 }} />
        {ins.items.map((item, i) => {
          const p = ease(t, item.at, item.at + 0.3);
          return (
            <div key={i} style={{ position: "absolute", top: i * 50, display: "flex", alignItems: "center", gap: 26, opacity: 0.25 + 0.75 * p }}>
              <div style={{ width: 16, height: 16, borderRadius: 99, border: `2px solid ${A.color.ink}`, background: p > 0.5 ? A.color.burgundy : A.color.paper, scale: String(1 + 0.4 * Math.sin(p * Math.PI)) }} />
              <div style={{ fontFamily: A.font.sans, fontWeight: 500, fontSize: 28, letterSpacing: "0.14em", textTransform: "uppercase", color: A.color.ink, whiteSpace: "nowrap" }}>{item.text}</div>
            </div>
          );
        })}
      </div>
    </AbsoluteFill>
  );
};

const StatementInsert = ({ ins, t, start }: { ins: Extract<AstroInsert, { kind: "statement" }>; t: number; start: number }) => {
  const p = ease(t, start, start + 1.1);
  return (
    <AbsoluteFill>
      <AbsoluteFill style={{ background: `radial-gradient(ellipse 60% 40% at 50% 44%, ${A.color.navyLight}, ${A.color.navy} 70%)` }} />
      <Stars count={50} seed="stmt" color={A.color.gold} area={[60, 260, 1020, 1400]} t={t} />
      <svg width="1080" height="1920" style={{ position: "absolute", inset: 0 }}>
        <Rays cx={540} cy={840} r1={355} r2={450} n={84} p={p} color={A.color.gold} spin={(t - start) * 4} />
        <DrawCircle cx={540} cy={840} r={330} p={p} color={A.color.gold} width={1.6} />
        <DrawCircle cx={540} cy={840} r={348} p={p} color={A.color.gold} width={1} dash="2 10" />
      </svg>
      <div style={{ position: "absolute", left: 240, right: 240, top: 840, translate: "0 -50%", textAlign: "center" }}>
        {ins.words.map((w, i) => {
          const q = ease(t, w.at, w.at + (w.style === "script" ? 0.6 : 0.4));
          if (w.style === "label") return <Label key={i} text={w.text} p={q} color={A.color.gold} style={{ marginBottom: 12 }} />;
          if (w.style === "script") return <Script key={i} text={w.text} p={q} color={A.color.gold} size={84} style={{ margin: "-6px 0 2px" }} />;
          return <Serif key={i} text={w.text} p={q} color={A.color.text} size={108} />;
        })}
      </div>
    </AbsoluteFill>
  );
};

/** Скрепка из тонкой линии. */
const Clip = ({ x, y, rot = 0, color = A.color.gold }: { x: number; y: number; rot?: number; color?: string }) => (
  <svg width="60" height="140" viewBox="0 0 60 140" style={{ position: "absolute", left: x, top: y, rotate: `${rot}deg` }}>
    <path d="M20 120 V30 a12 12 0 0 1 24 0 V110 a18 18 0 0 1 -36 0 V40" fill="none" stroke={color} strokeWidth="5" strokeLinecap="round" />
  </svg>
);

/** Фото/видео в рамке-полароиде, немного повёрнуто, со скрепкой. */
const Polaroid = ({ media, t, start, x, y, w, h, rot }: { media: NonNullable<Extract<AstroInsert, { kind: "points" }>["media"]>; t: number; start: number; x: number; y: number; w: number; h: number; rot: number }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const p = ease(t, start + 0.15, start + 0.55);
  const k = Math.max(w / media.size[0], h / media.size[1]);
  return (
    <div style={{ position: "absolute", left: x, top: y + (1 - p) * 60, opacity: p, rotate: `${rot}deg`, background: "#fbf7f0", padding: "16px 16px 60px", boxShadow: "0 24px 50px rgba(0,0,0,.4)" }}>
      <div style={{ position: "relative", width: w, height: h, overflow: "hidden" }}>
        {media.parts.map((part, i) => {
          const to = i + 1 < media.parts.length ? media.parts[i + 1].from : start + 60;
          return (
            <Sequence key={i} from={f(part.from) - f(start)} durationInFrames={Math.max(1, f(to) - f(part.from))} layout="none">
              <Video src={staticFile(media.file)} trimBefore={f(part.src)} muted style={{ position: "absolute", width: media.size[0] * k, height: media.size[1] * k, left: (w - media.size[0] * k) / 2, top: (h - media.size[1] * k) * 0.65, maxWidth: "none", filter: A.grade }} />
            </Sequence>
          );
        })}
      </div>
      <Clip x={w / 2 - 14} y={-70} rot={4} />
    </div>
  );
};

const PointsInsert = ({ ins, t, start }: { ins: Extract<AstroInsert, { kind: "points" }>; t: number; start: number }) => (
  <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 40% 30%, ${A.color.navyLight}, ${A.color.navy} 75%)` }}>
    <Stars count={24} seed="points" color={A.color.gold} area={[80, 260, 1000, 1350]} t={t} />
    {ins.media ? <Polaroid media={ins.media} t={t} start={start} x={575} y={330} w={360} h={450} rot={5} /> : null}
    <div style={{ position: "absolute", left: 100, top: 400, width: 440 }}>
      <Label text={ins.label} p={ease(t, start, start + 0.4)} color={A.color.gold} size={30} />
      <Serif text={ins.title.text} p={ease(t, ins.title.at, ins.title.at + 0.4)} color={A.color.text} size={78} style={{ marginTop: 22, textAlign: "left", transformOrigin: "left" }} />
      {ins.script ? <Script text={ins.script.text} p={ease(t, ins.script.at, ins.script.at + 0.6)} color={A.color.gold} size={66} style={{ marginTop: 12 }} /> : null}
    </div>
    <div style={{ position: "absolute", left: 100, top: 880, width: 880 }}>
      {ins.items.map((item, i) => {
        const p = ease(t, item.at, item.at + 0.35);
        return (
          <div key={i} style={{ display: "flex", alignItems: "center", gap: 30, marginBottom: 20, opacity: p, translate: `${(1 - p) * -30}px 0` }}>
            <div style={{ fontFamily: A.font.serif, fontSize: 100, lineHeight: 1, color: A.color.gold }}>[{i + 1}]</div>
            <div style={{ fontFamily: A.font.serif, fontSize: 74, lineHeight: 1.05, color: A.color.text }}>{item.text}</div>
          </div>
        );
      })}
    </div>
    {ins.note ? (
      <div
        style={{
          position: "absolute",
          // Записка ниже пунктов и левее зоны кнопок (X ≤ 862 ниже Y 1348).
          left: 330,
          top: 1170,
          width: 500,
          padding: "26px 30px 30px",
          background: A.color.paper,
          rotate: "-4deg",
          opacity: ease(t, ins.note.at, ins.note.at + 0.35),
          scale: String(0.9 + 0.1 * ease(t, ins.note.at, ins.note.at + 0.35)),
          clipPath: "polygon(0 4%, 6% 0, 14% 3%, 25% 0, 38% 4%, 52% 1%, 66% 4%, 80% 0, 92% 3%, 100% 0, 100% 96%, 90% 100%, 76% 97%, 60% 100%, 45% 96%, 30% 100%, 15% 97%, 0 100%)",
          boxShadow: "0 18px 40px rgba(0,0,0,.35)",
        }}
      >
        <Script text={ins.note.text} p={ease(t, ins.note.at + 0.15, ins.note.at + 0.9)} color={A.color.burgundy} size={60} style={{ lineHeight: 1.05 }} />
      </div>
    ) : null}
  </AbsoluteFill>
);

const PaperInsert = ({ ins, t, start }: { ins: Extract<AstroInsert, { kind: "paper" }>; t: number; start: number }) => {
  const p = ease(t, start, start + 0.5);
  return (
    <AbsoluteFill style={{ background: `radial-gradient(ellipse 80% 60% at 50% 40%, ${A.color.navyLight}, ${A.color.navy} 75%)` }}>
      <div style={{ position: "absolute", left: 120, top: 300 + (1 - p) * 80, width: 840, height: 1040, background: "#f6efe4", rotate: "-1.5deg", boxShadow: "0 30px 70px rgba(0,0,0,.45)", opacity: p }}>
        <Clip x={150} y={-60} rot={-6} />
        <Clip x={630} y={-60} rot={6} />
        <div style={{ position: "absolute", inset: "110px 50px 60px", display: "flex", flexDirection: "column", alignItems: "center", justifyContent: "center", gap: 18, textAlign: "center" }}>
          {ins.lines.map((line, i) => {
            const q = ease(t, line.at, line.at + 0.35);
            if (line.style === "label") return <Label key={i} text={line.text} p={q} color={A.color.burgundy} size={34} style={{ margin: "14px 0" }} />;
            const text = <Serif text={line.text} p={q} color={line.plate ? A.color.cream : A.color.ink} size={line.size ?? 90} style={{ textTransform: "none" }} />;
            return line.plate ? (
              <div key={i} style={{ background: A.color.burgundy, borderRadius: 14, padding: "4px 36px 12px", opacity: q, clipPath: `inset(0 ${(1 - q) * 100}% 0 0 round 14px)` }}>
                {text}
              </div>
            ) : (
              <div key={i}>{text}</div>
            );
          })}
        </div>
      </div>
    </AbsoluteFill>
  );
};

/** Круглая печать: текст по кругу медленно вращается, в центре звезда. */
const RoundStamp = ({ text, t, start, at }: { text: string; t: number; start: number; at: [number, number] }) => {
  const p = ease(t, start, start + 0.5);
  const r = 86;
  return (
    <svg width="240" height="240" viewBox="0 0 240 240" style={{ position: "absolute", left: at[0] - 120, top: at[1] - 120, opacity: p * 0.95, scale: String(0.8 + 0.2 * p) }}>
      <defs>
        <path id="astro-stamp" d={`M120 ${120 - r} a${r} ${r} 0 1 1 -0.1 0`} />
      </defs>
      <g transform={`rotate(${(t - start) * 18} 120 120)`}>
        <text fontFamily="AstroSans, sans-serif" fontWeight={500} fontSize={19} letterSpacing="4" fill={A.color.cream} style={{ textTransform: "uppercase" }}>
          <textPath href="#astro-stamp">{text}</textPath>
        </text>
      </g>
      <circle cx="120" cy="120" r={r - 22} fill="none" stroke={A.color.cream} strokeWidth="1.2" opacity="0.8" />
      <path d="M120 96 L125 115 L144 120 L125 125 L120 144 L115 125 L96 120 L115 115 Z" fill={A.color.gold} />
    </svg>
  );
};

// ---------- титры на лице ----------
// Рукописный акцент на лице — кремовый: золотой теряется на тёплом и красном.

const CaptionView = ({ c, t }: { c: AstroCaption; t: number }) => {
  const out = interpolate(t, [c.to - 0.08, c.to], [1, 0], clamp);
  const shadow = "0 2px 14px rgba(40,20,10,.45), 0 0 2px rgba(40,20,10,.4)";
  if (c.kind === "plate") {
    const p = ease(t, c.from, c.from + 0.3);
    return (
      <div style={{ position: "absolute", left: 120, right: 120, top: A.caption.bottom, translate: "0 -100%", textAlign: "center", opacity: out }}>
        <span style={{ display: "inline-block", background: A.color.burgundy, borderRadius: 14, padding: "6px 30px 12px", boxShadow: "0 10px 30px rgba(40,10,15,.35)", clipPath: `inset(0 ${(1 - p) * 100}% 0 0 round 14px)` }}>
          <span style={{ fontFamily: A.font.serif, fontSize: 58, lineHeight: 1.1, color: A.color.cream }}>{c.big}</span>
        </span>
      </div>
    );
  }
  if (c.kind === "small") {
    return (
      <div style={{ position: "absolute", left: A.caption.side, right: A.caption.side, top: A.caption.bottom, translate: "0 -100%", textAlign: "center", opacity: out, textShadow: shadow }}>
        <Label text={c.label ?? ""} p={ease(t, c.from, c.from + 0.25)} color={A.color.text} size={A.caption.small} style={{ lineHeight: 1.45 }} />
      </div>
    );
  }
  return (
    <div style={{ position: "absolute", left: A.caption.side - 40, right: A.caption.side - 40, top: A.caption.bottom, translate: "0 -100%", textAlign: "center", opacity: out, textShadow: shadow }}>
      {c.label ? <Label text={c.label} p={ease(t, c.from, c.from + 0.25)} color={A.color.text} /> : null}
      {c.big ? <Serif text={c.big} p={ease(t, c.from + 0.08, c.from + 0.45)} color={A.color.text} size={A.caption.big} style={{ marginTop: 6 }} /> : null}
      {c.script ? <Script text={c.script} p={ease(t, c.scriptAt ?? c.from + 0.3, (c.scriptAt ?? c.from + 0.3) + 0.6)} color={A.color.cream} size={A.caption.script} style={{ marginTop: -14 }} /> : null}
    </div>
  );
};

/** Заголовок ролика вверху первого кадра: подпись, крупное слово, рукописный акцент. */
const Headline = ({ h, t }: { h: NonNullable<AstroProps["headline"]>; t: number }) => {
  const out = interpolate(t, [h.to - 0.1, h.to], [1, 0], clamp);
  return (
    <div style={{ position: "absolute", left: 90, right: 90, top: A.headline.top, textAlign: "center", opacity: out, textShadow: "0 2px 16px rgba(40,20,10,.5), 0 0 2px rgba(40,20,10,.45)" }}>
      {h.label ? <Label text={h.label} p={ease(t, h.from, h.from + 0.3)} color={A.color.text} size={A.headline.label} /> : null}
      <Serif text={h.big} p={ease(t, h.from + 0.1, h.from + 0.55)} color={A.color.text} size={A.headline.big} style={{ marginTop: 8 }} />
      {h.script ? <Script text={h.script} p={ease(t, h.scriptAt ?? h.from + 0.5, (h.scriptAt ?? h.from + 0.5) + 0.7)} color={A.color.cream} size={A.headline.script} style={{ marginTop: -10 }} /> : null}
    </div>
  );
};

// ---------- ролик ----------

export const AstroReel = ({ seconds, video, videoEnd, voice, music, framing, cuts, captions, inserts, headline, stamp, head = [540, 760], textOnly = false }: AstroProps) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const t = frame / fps;
  return (
    <AbsoluteFill style={{ background: textOnly ? "#00ff00" : A.color.navy }}>
      {textOnly ? null : (
        <Interactive.Div name="Лицо • толчки крупности" style={{ position: "absolute", inset: 0 }}>
          <Face video={video} videoEnd={videoEnd} framing={framing} cuts={cuts} t={t} />
        </Interactive.Div>
      )}
      {(textOnly ? [] : cuts).map((cut, i) => {
        const end = i + 1 < cuts.length ? cuts[i + 1].at : seconds;
        if (cut.orbit) {
          return (
            <Sequence key={`o${i}`} name="Орбита вокруг головы" from={f(cut.at)} durationInFrames={f(end) - f(cut.at)}>
              <HeadOrbit start={cut.at} t={t} center={head} />
            </Sequence>
          );
        }
        const ins = cut.insert ? inserts[cut.insert] : undefined;
        if (!ins) return null;
        return (
          <Sequence key={`i${i}`} name={`Вставка ${cut.insert}`} from={f(cut.at)} durationInFrames={f(end) - f(cut.at)}>
            <Iris start={cut.at} t={t} bg={A.color.navy}>
              {ins.kind === "orbit" ? (
                <OrbitInsert ins={ins} t={t} start={cut.at} />
              ) : ins.kind === "list" ? (
                <ListInsert ins={ins} t={t} start={cut.at} />
              ) : ins.kind === "points" ? (
                <PointsInsert ins={ins} t={t} start={cut.at} />
              ) : ins.kind === "paper" ? (
                <PaperInsert ins={ins} t={t} start={cut.at} />
              ) : (
                <StatementInsert ins={ins} t={t} start={cut.at} />
              )}
            </Iris>
            <Audio src={staticFile(A.sfx.whoosh)} volume={A.sfx.volume} />
          </Sequence>
        );
      })}
      {stamp && !textOnly ? (
        <Sequence name="Круглая печать" from={f(stamp.from)} durationInFrames={f(stamp.to) - f(stamp.from)}>
          <RoundStamp text={stamp.text} t={t} start={stamp.from} at={stamp.at ?? [860, 1130]} />
        </Sequence>
      ) : null}
      {headline ? (
        <Sequence name={`Заголовок • ${headline.big}`} from={f(headline.from)} durationInFrames={f(headline.to) - f(headline.from)}>
          <Headline h={headline} t={t} />
        </Sequence>
      ) : null}
      {captions.map((c, i) => (
        <Sequence key={`c${i}`} name={`Титр • ${c.big ?? c.label}`} from={f(c.from)} durationInFrames={f(c.to) - f(c.from)}>
          <CaptionView c={c} t={t} />
        </Sequence>
      ))}
      {textOnly || !voice ? null : <Audio name="Голос" src={staticFile(voice)} volume={1} />}
      {textOnly || !music ? null : <Audio name="Музыка" src={staticFile(music)} volume={1} />}
    </AbsoluteFill>
  );
};
