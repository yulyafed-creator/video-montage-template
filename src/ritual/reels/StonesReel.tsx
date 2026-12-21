import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Bg,
  Body,
  Callout,
  CodeWord,
  Dust,
  Flash,
  Kicker,
  RitualRoot,
  Rule,
  Script,
  Smoke,
  Stone,
  Title,
  TopBlock,
} from "../kit";
import { Music, Scene, Timeline, totalFrames } from "../timeline";
import { gradeSoft, ritual } from "../tokens";

// Рилс 1 «Браслет и его камни»: «Изумрудный кристалл» — малахит и Дзи «9 глаз».
// Тексты и цена — из постов @selesti_soul 25.07.2025 и 21.05.2026 (проверить актуальность).
// Без вырезки: фото бренда целиком, природа — отдельными кадрами.
const P = "projects/selesti";
export const STONES_BPM = 108;

const scenes: Scene[] = [
  {
    name: "Хук",
    beats: 4,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/p0099.jpg`}
          zoom={[1.3, 1.12]}
          position="45% 55%"
          filter={gradeSoft}
        />
        <Smoke opacity={0.2} />
        <Dust seed="h" />
        <TopBlock align="center">
          <Kicker>Selesti Soul</Kicker>
          <Title delay={3} style={{ marginTop: 40 }}>
            Из чего собран
          </Title>
          <Script delay={12} style={{ marginTop: 6 }}>
            этот браслет?
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Малахит",
    beats: 6,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/p0098.jpg`}
          zoom={[1.06, 1.16]}
          drift={[0, -20]}
          position="0% 72%"
          filter={gradeSoft}
        />
        <Dust seed="m" count={30} />
        <Flash />
        <TopBlock>
          <Kicker size={26}>Камень 01 / 02</Kicker>
          <Stone delay={3} style={{ marginTop: 30 }}>
            МАЛАХИТ
          </Stone>
          <Rule delay={8} />
          <Body delay={12} size={54}>
            камень гармонии
            <br />и равновесия
          </Body>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Природа: кора",
    beats: 4,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/33009.mp4`}
          video
          startFrom={1}
          zoom={[1.1, 1.0]}
        />
        <Smoke opacity={0.18} startFrom={12} />
        <Dust seed="r" count={24} />
        <Flash strength={0.45} />
        <TopBlock>
          <Body size={60} style={{ color: ritual.cream }}>
            Как кольца на коре —
          </Body>
          <Script delay={8} size={92}>
            узор в каждой бусине
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Дзи 9 глаз",
    beats: 6,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/p0098_dzi.jpg`}
          zoom={[1.0, 1.07]}
          filter={gradeSoft}
        />
        <Callout cx={225} cy={875} r={175} to={[470, 1095]} delay={6} />
        <Dust seed="d" count={24} />
        <Flash strength={0.45} />
        <TopBlock top={1120}>
          <Kicker size={26}>Камень 02 / 02</Kicker>
          <Stone delay={3} size={70} style={{ marginTop: 30 }}>
            ДЗИ «9 ГЛАЗ»
          </Stone>
          <Body delay={14} size={42} style={{ marginTop: 22 }}>
            считается самой сильной из Дзи —
            <br />к удаче и процветанию
          </Body>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Природа: мох",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/9939.mp4`}
          video
          startFrom={2}
          zoom={[1.0, 1.12]}
          position="35% 50%"
        />
        <Smoke opacity={0.22} startFrom={20} />
        <Dust seed="n" count={30} />
        <Flash strength={0.4} />
        <TopBlock align="center">
          <Body size={58} style={{ color: ritual.cream }}>
            Собран руками Яны
          </Body>
          <Script delay={8} size={88}>
            в сильный день
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Финал",
    beats: 7,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/p0099.jpg`}
          zoom={[1.0, 1.1]}
          position="50% 40%"
          filter="saturate(.85) contrast(1.06) brightness(.5) sepia(.18)"
        />
        <Dust seed="f" count={36} />
        <Flash strength={0.4} />
        <TopBlock align="center">
          <Kicker size={26}>Браслет</Kicker>
          <Title delay={4} size={92} style={{ marginTop: 28 }}>
            «Изумрудный
            <br />
            кристалл»
          </Title>
          <Body delay={12} size={38} style={{ marginTop: 22 }}>
            малахит · Дзи «9 глаз»
          </Body>
          <Body
            delay={18}
            size={84}
            style={{ color: ritual.goldSoft, marginTop: 10 }}
          >
            9 990 ₽
          </Body>
        </TopBlock>
        <div style={{ position: "absolute", left: 96, right: 96, top: 1300 }}>
          <CodeWord word="МАЛАХИТ" note="забрать — напиши в комментариях" delay={26} />
        </div>
      </AbsoluteFill>
    ),
  },
];

export const STONES_FRAMES = totalFrames(scenes, STONES_BPM);

export const StonesReel: React.FC<{ textOnly?: boolean }> = ({
  textOnly = false,
}) => (
  <RitualRoot textOnly={textOnly}>
    <Timeline scenes={scenes} bpm={STONES_BPM} />
    {!textOnly && (
      <Music
        src={`${P}/music/relaxation-05.mp3`}
        start={6}
        total={STONES_FRAMES}
      />
    )}
  </RitualRoot>
);
