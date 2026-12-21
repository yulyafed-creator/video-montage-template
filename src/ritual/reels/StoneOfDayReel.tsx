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
import { ritual } from "../tokens";

// Рилс 4 «Камень дня»: лазурит. Значение — из поста @selesti_soul 12.05.2026
// («Лазурный восход»: любовь, гармония, дружба). Факты: золотые искры — включения
// пирита; лазурит широко использовали в украшениях Древнего Египта.
const P = "projects/selesti";
export const DAY_BPM = 76;

const scenes: Scene[] = [
  {
    name: "Хук",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/3350.mp4`}
          video
          startFrom={2}
          zoom={[1.18, 1.06]}
          position="62% 50%"
        />
        <Smoke opacity={0.25} />
        <Dust seed="h4" />
        <TopBlock align="center">
          <Kicker>Камень дня</Kicker>
          <Title delay={3} size={120} style={{ marginTop: 40 }}>
            Лазурит
          </Title>
          <Script delay={12} style={{ marginTop: 6 }}>
            камень неба
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Цвет",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/50867.mp4`}
          video
          startFrom={6}
          zoom={[1.06, 1.0]}
        />
        <PhotoCard
          src={`${P}/photo/sq8600.jpg`}
          width={620}
          height={620}
          cx={540}
          cy={1290}
          zoom={[1.0, 1.06]}
        />
        <Dust seed="c4" count={26} />
        <Flash strength={0.45} />
        <TopBlock>
          <Body size={58} style={{ color: ritual.cream }}>
            синий, как ночное небо,
          </Body>
          <Script delay={8} size={88}>
            с золотыми искрами
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Египет",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/33009.mp4`}
          video
          startFrom={4}
          zoom={[1.0, 1.1]}
        />
        <PhotoCard
          src={`${P}/photo/sq8605.jpg`}
          width={620}
          height={620}
          cx={540}
          cy={1290}
          zoom={[1.0, 1.06]}
          tilt={0}
        />
        <Dust seed="e4" count={26} />
        <Flash strength={0.45} />
        <TopBlock>
          <Kicker size={26}>В Древнем Египте</Kicker>
          <Body
            delay={4}
            size={52}
            style={{ color: ritual.cream, marginTop: 22 }}
          >
            из лазурита делали
            <br />
            украшения фараонов
          </Body>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Значение",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/22729.mp4`}
          video
          startFrom={8}
          zoom={[1.1, 1.0]}
        />
        <PhotoCard
          src={`${P}/photo/sq8597.jpg`}
          width={620}
          height={620}
          cx={540}
          cy={1290}
          zoom={[1.0, 1.06]}
        />
        <Smoke opacity={0.22} startFrom={14} />
        <Dust seed="v4" count={26} />
        <Flash strength={0.45} />
        <TopBlock>
          <Body size={58} style={{ color: ritual.cream }}>
            в традиции — камень
          </Body>
          <Script delay={8} size={88}>
            дружбы и гармонии
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Финал",
    beats: 5,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/3350.mp4`}
          video
          startFrom={9}
          zoom={[1.0, 1.08]}
          position="62% 50%"
          filter="brightness(.55) sepia(.2)"
        />
        <PhotoCard
          src={`${P}/photo/sq8600.jpg`}
          width={440}
          height={440}
          cx={540}
          cy={1080}
          zoom={[1.0, 1.05]}
          delay={6}
          tilt={0}
        />
        <Dust seed="f4" count={36} />
        <Flash strength={0.4} />
        <TopBlock align="center">
          <Title size={84}>Хочешь браслет</Title>
          <Script delay={8} size={92}>
            с лазуритом?
          </Script>
        </TopBlock>
        <div style={{ position: "absolute", left: 96, right: 96, top: 1340 }}>
          <CodeWord word="ЛАЗУРИТ" note="напиши в комментариях" delay={16} />
        </div>
      </AbsoluteFill>
    ),
  },
];

export const DAY_FRAMES = totalFrames(scenes, DAY_BPM);

export const StoneOfDayReel: React.FC<{ textOnly?: boolean }> = ({
  textOnly = false,
}) => (
  <RitualRoot textOnly={textOnly}>
    <Timeline scenes={scenes} bpm={DAY_BPM} />
    {!textOnly && (
      <Music src={`${P}/music/yoga-song.mp3`} start={12} total={DAY_FRAMES} />
    )}
  </RitualRoot>
);
