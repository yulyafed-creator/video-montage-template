import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Bg,
  Body,
  CodeWord,
  Dust,
  Flash,
  Kicker,
  RitualRoot,
  Script,
  Smoke,
  Title,
  TopBlock,
} from "../kit";
import { Music, Scene, Timeline, totalFrames } from "../timeline";
import { gradeSoft, ritual } from "../tokens";

// Рилс 3 «Собран вручную»: распаковка набора и браслет на руке — видео бренда
// с Диска (IMG_8801, 8631, 8632, 8656), природа — отдельными кадрами.
// Цена набора — с selestisoul.ru («от 3333 р.»).
const P = "projects/selesti";
export const HANDMADE_BPM = 96;

const Step: React.FC<{
  n: string;
  children: React.ReactNode;
  script?: string;
}> = ({ n, children, script }) => (
  <TopBlock>
    <Kicker size={26}>{n}</Kicker>
    <Body delay={4} size={62} style={{ color: ritual.cream, marginTop: 24 }}>
      {children}
    </Body>
    {script && (
      <Script delay={12} size={84}>
        {script}
      </Script>
    )}
  </TopBlock>
);

const video = (
  name: string,
  startFrom: number,
  zoom: [number, number] = [1.04, 1.12],
) => (
  <Bg
    src={`${P}/video/${name}.mp4`}
    video
    startFrom={startFrom}
    zoom={zoom}
    filter={gradeSoft}
  />
);

const scenes: Scene[] = [
  {
    name: "Хук",
    beats: 4,
    node: (
      <AbsoluteFill>
        {video("v8801", 0, [1.12, 1.02])}
        <Dust seed="h3" count={30} />
        <TopBlock align="center">
          <Kicker>Selesti Soul</Kicker>
          <Title delay={3} style={{ marginTop: 40 }}>
            Собран вручную
          </Title>
          <Script delay={12} style={{ marginTop: 6 }}>
            под твой запрос
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Камни",
    beats: 4,
    node: (
      <AbsoluteFill>
        {video("v8801", 7)}
        <Dust seed="k3" count={24} />
        <Flash strength={0.4} />
        <Step n="01 / 04">натуральные камни</Step>
      </AbsoluteFill>
    ),
  },
  {
    name: "Природа",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/50867.mp4`}
          video
          startFrom={4}
          zoom={[1.0, 1.1]}
          position="40% 50%"
        />
        <Smoke opacity={0.3} startFrom={8} />
        <Dust seed="n3" count={30} />
        <Flash strength={0.45} />
        <TopBlock align="center" top={720}>
          <Body size={60} style={{ color: ritual.cream }}>
            сила природы —
          </Body>
          <Script delay={8} size={92}>
            в каждой бусине
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Дзи и фурнитура",
    beats: 4,
    node: (
      <AbsoluteFill>
        {video("v8631", 3)}
        <Dust seed="d3" count={24} />
        <Flash strength={0.4} />
        <Step n="02 / 04">Дзи, фурнитура и леска</Step>
      </AbsoluteFill>
    ),
  },
  {
    name: "Набор",
    beats: 4,
    node: (
      <AbsoluteFill>
        {video("v8632", 2)}
        <Dust seed="s3" count={24} />
        <Flash strength={0.4} />
        <Step n="03 / 04" script="набор от 3 333 ₽">
          собери талисман сам
        </Step>
      </AbsoluteFill>
    ),
  },
  {
    name: "Коробка",
    beats: 3,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/p0073.jpg`}
          zoom={[1.1, 1.2]}
          position="50% 60%"
          filter={gradeSoft}
        />
        <Dust seed="b3" count={30} />
        <Flash strength={0.45} />
        <Step n="04 / 04" script="руками Яны">
          или готовый браслет,
          <br />
          собранный
        </Step>
      </AbsoluteFill>
    ),
  },
  {
    name: "На руке",
    beats: 4,
    node: (
      <AbsoluteFill>
        {video("v8656", 1, [1.0, 1.08])}
        <Dust seed="r3" count={24} />
        <Flash strength={0.35} />
        <TopBlock align="center">
          <Body size={60} style={{ color: ritual.cream }}>
            и носи каждый день
          </Body>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Финал",
    beats: 6,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/photo/p0053.jpg`}
          zoom={[1.0, 1.1]}
          position="50% 50%"
          filter="saturate(.85) contrast(1.06) brightness(.5) sepia(.18)"
        />
        <Smoke opacity={0.22} startFrom={26} />
        <Dust seed="f3" count={36} />
        <Flash strength={0.4} />
        <TopBlock align="center">
          <Title size={86}>Набор или</Title>
          <Script delay={8} size={92}>
            готовый браслет?
          </Script>
        </TopBlock>
        <div style={{ position: "absolute", left: 96, right: 96, top: 1180 }}>
          <CodeWord word="НАБОР" note="напиши в комментариях — расскажем" delay={18} />
        </div>
      </AbsoluteFill>
    ),
  },
];

export const HANDMADE_FRAMES = totalFrames(scenes, HANDMADE_BPM);

export const HandmadeReel: React.FC<{ textOnly?: boolean }> = ({
  textOnly = false,
}) => (
  <RitualRoot textOnly={textOnly}>
    <Timeline scenes={scenes} bpm={HANDMADE_BPM} />
    {!textOnly && (
      <Music
        src={`${P}/music/just-chill.mp3`}
        start={8}
        total={HANDMADE_FRAMES}
      />
    )}
  </RitualRoot>
);
