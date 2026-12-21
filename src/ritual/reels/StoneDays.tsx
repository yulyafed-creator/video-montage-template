import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Bg,
  Body,
  CodeWord,
  Dust,
  Flash,
  Kicker,
  PhotoCard,
  RitualRoot,
  Script,
  Smoke,
  Title,
  TopBlock,
} from "../kit";
import { Music, Scene, Timeline, totalFrames } from "../timeline";
import { gradeSoft, ritual } from "../tokens";
import { FlashReel, flashFrames } from "./FlashReel";

// «Камень дня» по шаблону: хук на природе → три факта/значения → финал с
// кодовым словом. Значения — из постов @selesti_soul, факты — общеизвестные
// (оливин в метеоритах, пористость лавы от газа, имя апатита от греч. «обманывать»).
const P = "projects/selesti";
const BPM = 76;

type Fact = {
  bg: string;
  video?: boolean;
  start?: number;
  position?: string;
  card?: string;
  kicker?: string;
  lead: string;
  accent?: string;
};

type StoneDay = {
  name: string;
  epithet: string;
  hookBg: string;
  hookPos?: string;
  facts: Fact[];
  final: {
    bg: string;
    video?: boolean;
    card?: string;
    title: string;
    script: string;
    code: string;
  };
  music: string;
  musicStart: number;
};

const bgOf = (
  b: string,
  video?: boolean,
  start = 2,
  position = "50% 50%",
  photo = false,
) => (
  <Bg
    src={b}
    video={video}
    startFrom={start}
    zoom={[1.06, 1.0]}
    position={position}
    filter={photo ? gradeSoft : undefined}
  />
);

const build = (d: StoneDay): Scene[] => [
  {
    name: "Хук",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={d.hookBg}
          video
          startFrom={2}
          zoom={[1.18, 1.06]}
          position={d.hookPos ?? "50% 50%"}
        />
        <Smoke opacity={0.25} />
        <Dust seed={`h-${d.name}`} />
        <TopBlock align="center">
          <Kicker>Камень дня</Kicker>
          <Title
            delay={3}
            size={d.name.length > 10 ? 100 : 120}
            style={{ marginTop: 40 }}
          >
            {d.name}
          </Title>
          <Script delay={12} style={{ marginTop: 6 }}>
            {d.epithet}
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  ...d.facts.map((f, i) => ({
    name: `Факт ${i + 1}`,
    beats: 3,
    node: (
      <AbsoluteFill>
        {bgOf(f.bg, f.video, f.start, f.position, !f.video)}
        {f.card && (
          <PhotoCard src={f.card} width={620} height={620} cx={540} cy={1290} />
        )}
        <Dust seed={`f${i}-${d.name}`} count={26} />
        <Flash strength={0.45} />
        <TopBlock>
          {f.kicker && <Kicker size={26}>{f.kicker}</Kicker>}
          <Body
            delay={f.kicker ? 4 : 0}
            size={56}
            style={{ color: ritual.cream, marginTop: f.kicker ? 22 : 0 }}
          >
            {f.lead}
          </Body>
          {f.accent && (
            <Script delay={8} size={88}>
              {f.accent}
            </Script>
          )}
        </TopBlock>
      </AbsoluteFill>
    ),
  })),
  {
    name: "Финал",
    beats: 5,
    node: (
      <AbsoluteFill>
        <Bg
          src={d.final.bg}
          video={d.final.video}
          startFrom={6}
          zoom={[1.0, 1.08]}
          filter="saturate(.85) contrast(1.06) brightness(.5) sepia(.2)"
        />
        {d.final.card && (
          <PhotoCard
            src={d.final.card}
            width={440}
            height={440}
            cx={540}
            cy={1080}
            delay={6}
          />
        )}
        <Dust seed={`end-${d.name}`} count={36} />
        <Flash strength={0.4} />
        <TopBlock align="center">
          <Title size={84}>{d.final.title}</Title>
          <Script delay={8} size={92}>
            {d.final.script}
          </Script>
        </TopBlock>
        <div style={{ position: "absolute", left: 96, right: 96, top: 1340 }}>
          <CodeWord word={d.final.code} note="напиши в комментариях" delay={16} />
        </div>
      </AbsoluteFill>
    ),
  },
];

const days: Record<string, StoneDay> = {
  roseQuartz: {
    name: "Розовый кварц",
    epithet: "камень сердца",
    hookBg: `${P}/stock/50867.mp4`,
    facts: [
      {
        bg: `${P}/photo/p0064.jpg`,
        position: "50% 55%",
        lead: "нежно-розовый, как рассвет,",
        accent: "и такой же тёплый",
      },
      {
        bg: `${P}/photo/p0014.jpg`,
        position: "50% 45%",
        kicker: "По легенде",
        lead: "его связывали с богиней любви",
      },
      {
        bg: `${P}/stock/17426.mp4`,
        video: true,
        start: 3,
        lead: "в традиции —",
        accent: "нежность и гармония",
      },
    ],
    final: {
      bg: `${P}/photo/p0064.jpg`,
      title: "Хочешь браслет",
      script: "с розовым кварцем?",
      code: "КВАРЦ",
    },
    music: "valley-sunset.mp3",
    musicStart: 40,
  },
  olivine: {
    name: "Оливин",
    epithet: "камень солнца",
    hookBg: `${P}/stock/50860.mp4`,
    facts: [
      {
        bg: `${P}/stock/9939.mp4`,
        video: true,
        card: `${P}/photo/sq8207.jpg`,
        lead: "зелёный, как молодая",
        accent: "листва",
      },
      {
        bg: `${P}/stock/3350.mp4`,
        video: true,
        start: 6,
        position: "62% 50%",
        card: `${P}/photo/sq8207.jpg`,
        kicker: "Интересно",
        lead: "оливин находят даже в метеоритах",
      },
      {
        bg: `${P}/stock/45634.mp4`,
        video: true,
        card: `${P}/photo/sq8207.jpg`,
        lead: "в традиции —",
        accent: "удача и достаток",
      },
    ],
    final: {
      bg: `${P}/stock/50860.mp4`,
      video: true,
      card: `${P}/photo/sq8207.jpg`,
      title: "Хочешь браслет",
      script: "с оливином?",
      code: "ОЛИВИН",
    },
    music: "relaxation-05.mp3",
    musicStart: 60,
  },
  lava: {
    name: "Лава",
    epithet: "дыхание вулкана",
    hookBg: `${P}/stock/22729.mp4`,
    facts: [
      {
        bg: `${P}/stock/50857.mp4`,
        video: true,
        card: `${P}/photo/sq8247.jpg`,
        lead: "застывшая вулканическая",
        accent: "порода",
      },
      {
        bg: `${P}/stock/33009.mp4`,
        video: true,
        card: `${P}/photo/sq8247.jpg`,
        kicker: "Почему она пористая",
        lead: "это следы газа, застывшие в камне",
      },
      {
        bg: `${P}/stock/22729.mp4`,
        video: true,
        start: 10,
        card: `${P}/photo/sq8247.jpg`,
        lead: "в традиции —",
        accent: "уверенность и опора",
      },
    ],
    final: {
      bg: `${P}/stock/50857.mp4`,
      video: true,
      card: `${P}/photo/sq8247.jpg`,
      title: "Хочешь браслет",
      script: "с лавой?",
      code: "ЛАВА",
    },
    music: "yoga-song.mp3",
    musicStart: 50,
  },
  apatite: {
    name: "Апатит",
    epithet: "камень идей",
    hookBg: `${P}/stock/45634.mp4`,
    hookPos: "22% 50%",
    facts: [
      {
        bg: `${P}/stock/50867.mp4`,
        video: true,
        start: 8,
        card: `${P}/photo/sq8210.jpg`,
        lead: "сине-зелёный, как глубокая",
        accent: "вода",
      },
      {
        bg: `${P}/stock/9939.mp4`,
        video: true,
        start: 4,
        card: `${P}/photo/sq8210.jpg`,
        kicker: "Имя с секретом",
        lead: "от греческого «обманывать»: его путали с другими камнями",
      },
      {
        bg: `${P}/stock/50860.mp4`,
        video: true,
        start: 5,
        card: `${P}/photo/sq8210.jpg`,
        lead: "в традиции —",
        accent: "энергия новых идей",
      },
    ],
    final: {
      bg: `${P}/stock/45634.mp4`,
      video: true,
      card: `${P}/photo/sq8210.jpg`,
      title: "Хочешь браслет",
      script: "с апатитом?",
      code: "АПАТИТ",
    },
    music: "just-chill.mp3",
    musicStart: 45,
  },
};

const reel = (d: StoneDay) => {
  const scenes = build(d);
  const total = totalFrames(scenes, BPM);
  const C: React.FC<{ textOnly?: boolean }> = ({ textOnly = false }) => (
    <RitualRoot textOnly={textOnly}>
      <Timeline scenes={scenes} bpm={BPM} />
      {!textOnly && (
        <Music
          src={`${P}/music/${d.music}`}
          start={d.musicStart}
          total={total}
        />
      )}
    </RitualRoot>
  );
  return { C, total };
};

export const RoseQuartz = reel(days.roseQuartz);
export const Olivine = reel(days.olivine);
export const Lava = reel(days.lava);
export const Apatite = reel(days.apatite);

// Подарок к Новому году — фото бренда целиком.
const giftScenes: Scene[] = [
  {
    name: "Хук",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/17426.mp4`}
          video
          startFrom={2}
          zoom={[1.15, 1.04]}
          filter="brightness(.6) sepia(.15)"
        />
        <Smoke opacity={0.25} />
        <Dust seed="g0" />
        <TopBlock align="center">
          <Kicker>Новогодний подарок</Kicker>
          <Title delay={3} size={100} style={{ marginTop: 40 }}>
            Подарок, который
          </Title>
          <Script delay={12}>что-то значит</Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  ...(
    [
      ["p0016.jpg", "50% 50%", "камни под её запрос"],
      ["p0098.jpg", "20% 70%", "собран вручную, в сильный день"],
      ["p0073.jpg", "50% 60%", "в коробке с атласной лентой"],
    ] as const
  ).map(([img, pos, text], i) => ({
    name: `Кадр ${i + 1}`,
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/${img}`}
          zoom={[1.06, 1.16]}
          position={pos}
          filter={gradeSoft}
        />
        <Dust seed={`g${i + 1}`} count={26} />
        <Flash strength={0.45} />
        <TopBlock>
          <Body size={58} style={{ color: ritual.cream }}>
            {text}
          </Body>
        </TopBlock>
      </AbsoluteFill>
    ),
  })),
  {
    name: "Финал",
    beats: 5,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/p0053.jpg`}
          zoom={[1.0, 1.08]}
          filter="saturate(.85) contrast(1.06) brightness(.5) sepia(.18)"
        />
        <Dust seed="g9" count={36} />
        <Flash strength={0.4} />
        <TopBlock align="center">
          <Title size={84}>До Нового года</Title>
          <Script delay={8} size={92}>
            две недели
          </Script>
          <Body delay={14} size={40} style={{ marginTop: 22 }}>
            набор — 3 333 ₽ · готовый — от 3 990 ₽
          </Body>
        </TopBlock>
        <div style={{ position: "absolute", left: 96, right: 96, top: 1250 }}>
          <CodeWord word="ПОДАРОК" note="напиши в комментариях" delay={20} />
        </div>
      </AbsoluteFill>
    ),
  },
];
const GIFT_TOTAL = totalFrames(giftScenes, BPM);
export const Gift = {
  total: GIFT_TOTAL,
  C: (({ textOnly = false }) => (
    <RitualRoot textOnly={textOnly}>
      <Timeline scenes={giftScenes} bpm={BPM} />
      {!textOnly && (
        <Music
          src={`${P}/music/valley-sunset.mp3`}
          start={70}
          total={GIFT_TOTAL}
        />
      )}
    </RitualRoot>
  )) as React.FC<{ textOnly?: boolean }>,
};

// «Останови видео» — камень недели.
const weekStones = [
  "Малахит — равновесие",
  "Лазурит — честные разговоры",
  "Розовый кварц — нежность к себе",
  "Оливин — удача в делах",
  "Лава — уверенность",
  "Апатит — новые идеи",
  "Агат — ясная голова",
  "Оникс — твёрдые границы",
  "Аметист — спокойствие",
  "Тигровый глаз — смелость",
  "Лабрадор — интуиция",
  "Лунный камень — мягкость",
  "Цитрин — радость",
  "Гематит — опора",
  "Кахолонг — умиротворение",
  "Авантюрин — везение",
];
export const StoneOfWeek = {
  total: flashFrames(weekStones.length),
  C: (({ textOnly = false }) => (
    <FlashReel
      textOnly={textOnly}
      kicker="Камень недели"
      title="Останови видео —"
      script="твой камень недели"
      messages={weekStones}
      bg={`${P}/stock/45634.mp4`}
      bgStart={3}
      music="valley-sunset.mp3"
      musicStart={20}
      outro="Какой камень выпал?"
    />
  )) as React.FC<{ textOnly?: boolean }>,
};
