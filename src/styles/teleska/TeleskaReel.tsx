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
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { Audio, Video } from "@remotion/media";
import { TELESKA as T } from "./preset";

// Стиль «Телеска»: говорящая голова + вставки живого видео на бежевом фоне.
//
// Ролик описывается данными: кадр лица (framing), монтаж (cuts), титры
// (captions), вставки (inserts). Компонент только показывает. Тайминги — секунды
// смонтированной шкалы. textOnly — режим проверки безопасной зоны (только титры
// на зелёном фоне, см. scripts/teleska.py safe).

if (typeof document !== "undefined") {
  const handle = delayRender("Шрифт «Телески»");
  const CYR = "U+0301,U+0400-045F,U+0490-0491,U+04B0-04B1,U+2116";
  const LAT = "U+0000-00FF,U+2000-206F";
  Promise.all(
    (
      [
        ["montserrat-cyrillic-400-normal.woff2", CYR, "400"],
        ["montserrat-latin-400-normal.woff2", LAT, "400"],
        ["montserrat-cyrillic-500-normal.woff2", CYR, "500"],
        ["montserrat-latin-500-normal.woff2", LAT, "500"],
      ] as const
    ).map(([file, unicodeRange, weight]) =>
      new FontFace(T.font.family, `url(${staticFile(`fonts/${file}`)})`, { weight, unicodeRange })
        .load()
        .then((face) => document.fonts.add(face)),
    ),
  )
    .catch(() => undefined)
    .finally(() => continueRender(handle));
}

/** Общий и средний план: масштаб и точка фокуса (лицо) в кадре 1080×1920. */
export type TeleskaFraming = Record<"far" | "mid", { zoom: number; focus: readonly [number, number] }>;
export type TeleskaCut = { at: number; face?: "far" | "mid"; insert?: string };
/** plate — короткая фраза на бордовой плашке; big — ключевое слово крупнее. */
export type TeleskaCaption = { from: number; to: number; text: string; kind: "plate" | "big"; size?: number; y?: number };
/** Видео на карточке вставки: src — секунда в клипе, size — размер клипа,
 *  pos — какую часть кадра оставить (0,5 — середина), card — свой размер карточки. */
export type TeleskaMedia = { file: string; from: number; to: number; src: number; size: [number, number]; pos?: [number, number]; card?: [number, number] };
/** Вставка: карточки с видео, перечёркнутое слово по центру или своя графическая
 *  сцена (scene: компонент рисует бежевый слайд; время в нём — от начала вставки). */
export type TeleskaInsert = { media?: TeleskaMedia[]; crossedWord?: string; scene?: React.ReactNode };

export type TeleskaProps = {
  seconds: number;
  /** Видео говорящей головы (паузы вырезаны) и где оно кончается: дальше стоит последний кадр. */
  video: string;
  videoEnd: number;
  voice: string;
  music?: string;
  framing: TeleskaFraming;
  cuts: TeleskaCut[];
  captions: TeleskaCaption[];
  inserts: Record<string, TeleskaInsert>;
  textOnly?: boolean;
};

const EASE = Easing.bezier(0.16, 1, 0.3, 1);
const clamp = { extrapolateLeft: "clamp", extrapolateRight: "clamp" } as const;
const FONT = `${T.font.family}, ${T.font.fallback}`;

/** Сдвиг, который ставит точку фокуса в центр, не открывая края кадра. */
const framingShift = (zoom: number, [fx, fy]: readonly [number, number]) => {
  const cx = Math.min(1080 - 540 / zoom, Math.max(540 / zoom, fx));
  const cy = Math.min(1920 - 960 / zoom, Math.max(960 / zoom, fy));
  return { x: -zoom * (cx - 540), y: -zoom * (cy - 960) };
};

/** Лицо: один непрерывный дубль; крупность плавно перетекает от плана к плану. */
const Face = ({ video, videoEnd, framing, cuts }: Pick<TeleskaProps, "video" | "videoEnd" | "framing" | "cuts">) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = frame / fps;
  const faces = cuts.filter((c) => c.face);
  const k = faces.reduce((found, c, i) => (c.at <= t ? i : found), 0);
  const cur = framing[faces[k].face ?? "far"];
  const prev = framing[faces[Math.max(0, k - 1)].face ?? "far"];
  const p = interpolate(t, [faces[k].at, faces[k].at + T.zoom.time], [0, 1], { ...clamp, easing: Easing.inOut(Easing.sin) });
  const mix = (a: number, b: number) => a + (b - a) * p;
  const z = mix(prev.zoom, cur.zoom) * (1 + T.zoom.breath * Math.sin(t / 2.3));
  const { x, y } = framingShift(z, [mix(prev.focus[0], cur.focus[0]), mix(prev.focus[1], cur.focus[1])]);
  const style: React.CSSProperties = { width: 1080, height: 1920, objectFit: "cover", scale: String(z), translate: `${x}px ${y}px` };
  const end = Math.round(videoEnd * fps);
  if (!video) {
    // Витрина без съёмки: заглушка вместо говорящей головы, крупность всё равно видна.
    return (
      <AbsoluteFill style={{ overflow: "hidden" }}>
        <div style={{ ...style, display: "flex", alignItems: "flex-start", justifyContent: "center", background: "radial-gradient(ellipse 35% 22% at 46% 37%, #c9b8a6, #e9e3da 70%)" }}>
          <div style={{ marginTop: 420, fontFamily: "Inter", fontSize: 34, color: "rgba(60,40,30,.45)" }}>здесь ваше видео</div>
        </div>
      </AbsoluteFill>
    );
  }
  return (
    <AbsoluteFill style={{ overflow: "hidden" }}>
      <Sequence durationInFrames={end}>
        <Video src={staticFile(video)} muted style={style} />
      </Sequence>
      {/* Хвост после конца речи: последний кадр стоит, пока читается титр. */}
      <Sequence from={end}>
        <Freeze frame={end - 1}>
          <Video src={staticFile(video)} muted style={style} />
        </Freeze>
      </Sequence>
    </AbsoluteFill>
  );
};

/** Карточка с живым видео: первая приходит снизу, следующие сменяют её на месте; внутри — медленный наезд. */
const MediaCard = ({ m, first }: { m: TeleskaMedia; first: boolean }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = m.from + frame / fps;
  const p = interpolate(t, [m.from, m.from + 0.35], [0, 1], { ...clamp, easing: EASE });
  const zoom = interpolate(t, [m.from, m.to], [1.02, 1.1], clamp);
  const [cw, ch] = m.card ?? [T.card.width, T.card.height];
  // Кадрирование «по заполнению»: видео покрывает карточку целиком, лишнее за краем.
  const k = Math.max(cw / m.size[0], ch / m.size[1]);
  const w = m.size[0] * k;
  const h = m.size[1] * k;
  const [px, py] = m.pos ?? [0.5, 0.5];
  return (
    <div
      style={{
        position: "absolute",
        left: (1080 - cw) / 2,
        top: T.card.centerY + 25 * Number(!!m.card) - ch / 2 + (first ? (1 - p) * 40 : 0),
        width: cw,
        height: ch,
        borderRadius: T.card.radius,
        overflow: "hidden",
        opacity: p,
        boxShadow: T.card.shadow,
      }}
    >
      {m.file ? (
        <Video
          src={staticFile(m.file)}
          trimBefore={Math.round(m.src * fps)}
          muted
          style={{ position: "absolute", width: w, height: h, left: (cw - w) * px, top: (ch - h) * py, scale: String(zoom), maxWidth: "none" }}
        />
      ) : (
        // Витрина без съёмки: заглушка вместо видео вставки.
        <div style={{ position: "absolute", inset: 0, background: "linear-gradient(135deg, #b9a796, #8f7c6c)", display: "flex", alignItems: "center", justifyContent: "center", fontFamily: "Inter", fontSize: 32, color: "rgba(255,255,255,.7)" }}>
          живое видео по теме
        </div>
      )}
    </div>
  );
};

/** Перечёркнутое слово: слово по центру, затем две тонкие красные линии крестом. */
const CrossedWord = ({ word, start }: { word: string; start: number }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = start + frame / fps;
  const show = interpolate(t, [start, start + 0.3], [0, 1], { ...clamp, easing: EASE });
  const line1 = interpolate(t, [start + 0.35, start + 0.6], [0, 1], { ...clamp, easing: EASE });
  const line2 = interpolate(t, [start + 0.55, start + 0.8], [0, 1], { ...clamp, easing: EASE });
  const { width: W, height: H } = T.cross;
  const len = Math.hypot(W, H);
  return (
    <AbsoluteFill style={{ alignItems: "center", justifyContent: "center" }}>
      <div style={{ position: "relative", width: W, height: H, display: "flex", alignItems: "center", justifyContent: "center" }}>
        <div style={{ fontFamily: FONT, fontWeight: 500, fontSize: T.cross.size, letterSpacing: "-0.01em", color: T.color.accent, opacity: show, translate: `0 ${(1 - show) * 14}px` }}>
          {word}
        </div>
        <svg width={W} height={H} style={{ position: "absolute", inset: 0, overflow: "visible" }}>
          <line x1={0} y1={0} x2={W} y2={H} stroke={T.color.cross} strokeWidth={T.cross.stroke} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - line1)} />
          <line x1={W} y1={0} x2={0} y2={H} stroke={T.color.cross} strokeWidth={T.cross.stroke} strokeLinecap="round" strokeDasharray={len} strokeDashoffset={len * (1 - line2)} />
        </svg>
      </div>
    </AbsoluteFill>
  );
};

const InsertView = ({ insert, start }: { insert: TeleskaInsert; start: number }) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  return (
    <AbsoluteFill style={{ background: T.color.beige }}>
      {insert.scene ?? null}
      {insert.crossedWord ? <CrossedWord word={insert.crossedWord} start={start} /> : null}
      {(insert.media ?? []).map((m, i) => (
        <Sequence key={`${m.file}-${m.from}`} name={`Видео • ${m.file.split("/").pop()}`} from={f(m.from) - f(start)} durationInFrames={f(m.to) - f(m.from)}>
          <MediaCard m={m} first={i === 0} />
        </Sequence>
      ))}
    </AbsoluteFill>
  );
};

const CaptionView = ({ c, onBeige }: { c: TeleskaCaption; onBeige: boolean }) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const t = c.from + frame / fps;
  const p = interpolate(t, [c.from, c.from + (c.kind === "big" ? 0.35 : 0.22)], [0, 1], { ...clamp, easing: EASE });
  const out = interpolate(t, [c.to - 0.08, c.to], [1, 0], clamp);
  const y = c.y ?? T.captionY;
  if (c.kind === "plate") {
    return (
      <div style={{ position: "absolute", left: T.plate.side, right: T.plate.side, top: y, translate: "0 -50%", textAlign: "center", opacity: p * out }}>
        <span
          style={{
            display: "inline",
            boxDecorationBreak: "clone",
            WebkitBoxDecorationBreak: "clone",
            background: T.color.accent,
            color: T.color.plateText,
            fontFamily: FONT,
            fontSize: T.plate.size,
            lineHeight: T.plate.lineHeight,
            padding: T.plate.padding,
            borderRadius: T.plate.radius,
            scale: String(0.94 + 0.06 * p),
          }}
        >
          {c.text}
        </span>
      </div>
    );
  }
  // На живом кадре под крупным словом — кремовая подложка; на бежевом фоне её нет.
  const backing: React.CSSProperties = onBeige
    ? {}
    : { background: T.color.backing, borderRadius: T.big.radius, padding: T.big.padding, boxDecorationBreak: "clone", WebkitBoxDecorationBreak: "clone" };
  return (
    <div
      style={{
        position: "absolute",
        left: T.big.side,
        right: T.big.side,
        top: y,
        translate: `0 calc(-50% + ${(1 - p) * 18}px)`,
        textAlign: "center",
        fontFamily: FONT,
        fontWeight: 500,
        fontSize: c.size ?? T.big.size,
        lineHeight: T.big.lineHeight,
        letterSpacing: T.big.letterSpacing,
        color: T.color.accent,
        opacity: p * out,
        filter: p < 1 ? `blur(${(1 - p) * 8}px)` : undefined,
      }}
    >
      <span style={backing}>{c.text}</span>
    </div>
  );
};

export const TeleskaReel = ({ seconds, video, videoEnd, voice, music, framing, cuts, captions, inserts, textOnly = false }: TeleskaProps) => {
  const { fps } = useVideoConfig();
  const f = (s: number) => Math.round(s * fps);
  const cutAt = (t: number) => cuts.reduce((found, cut) => (cut.at <= t ? cut : found), cuts[0]);
  return (
    <AbsoluteFill style={{ background: textOnly ? "#00ff00" : T.color.beige }}>
      {textOnly ? null : (
        <Interactive.Div name="Лицо • плавная крупность" style={{ position: "absolute", inset: 0 }}>
          <Face video={video} videoEnd={videoEnd} framing={framing} cuts={cuts} />
        </Interactive.Div>
      )}
      {(textOnly ? [] : cuts).map((cut, i) => {
        if (!cut.insert || !inserts[cut.insert]) return null;
        const end = i + 1 < cuts.length ? cuts[i + 1].at : seconds;
        return (
          <Sequence key={`${cut.insert}-${cut.at}`} name={`Вставка ${cut.insert}`} from={f(cut.at)} durationInFrames={f(end) - f(cut.at)}>
            <InsertView insert={inserts[cut.insert]} start={cut.at} />
          </Sequence>
        );
      })}
      {captions.map((c, i) => (
        <Sequence key={i} name={`Титр • ${c.text}`} from={f(c.from)} durationInFrames={f(c.to) - f(c.from)}>
          <CaptionView c={c} onBeige={!!cutAt(c.from).insert} />
        </Sequence>
      ))}
      {textOnly || !voice ? null : <Audio name="Голос" src={staticFile(voice)} volume={1} />}
      {textOnly || !music ? null : <Audio name="Музыка" src={staticFile(music)} volume={1} />}
    </AbsoluteFill>
  );
};
