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
  Rule,
  Script,
  Smoke,
  Stone,
  Title,
  TopBlock,
} from "../kit";
import { Music, Scene, Timeline, totalFrames } from "../timeline";
import { gradeSoft, ritual } from "../tokens";

// Рилс 2 «Какой браслет под ваш запрос». Запросы — категории сайта selestisoul.ru,
// значения камней — из постов @selesti_soul (оливин 18.05.2026, апатит 20.05.2026,
// лава 08.05.2026, розовый кварц 22.05.2026). Каталожные фото — карточкой, без вырезки.
const P = "projects/selesti";
export const REQUEST_BPM = 108;

const Request: React.FC<{
  n: string;
  label: string;
  stone: string;
  text: React.ReactNode;
  bg: React.ReactNode;
  card?: string;
  cardPos?: string;
}> = ({ n, label, stone, text, bg, card, cardPos = "50% 50%" }) => (
  <AbsoluteFill>
    {bg}
    {card && (
      <PhotoCard
        src={card}
        width={620}
        height={620}
        cx={540}
        cy={1290}
        position={cardPos}
        zoom={[1.0, 1.06]}
      />
    )}
    <Dust seed={n} count={26} />
    <Flash strength={0.5} />
    <TopBlock>
      <Kicker size={26}>
        {n} / 04 · {label}
      </Kicker>
      <Stone delay={3} size={68} style={{ marginTop: 28 }}>
        {stone}
      </Stone>
      <Rule delay={8} />
      <Body delay={12} size={44}>
        {text}
      </Body>
    </TopBlock>
  </AbsoluteFill>
);

const scenes: Scene[] = [
  {
    name: "Хук",
    beats: 4,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/22729.mp4`}
          video
          startFrom={3}
          zoom={[1.15, 1.04]}
        />
        <Smoke opacity={0.3} />
        <Dust seed="h2" />
        <TopBlock align="center" top={720}>
          <Kicker>Selesti Soul</Kicker>
          <Title delay={3} style={{ marginTop: 40 }}>
            Какой браслет
          </Title>
          <Script delay={12} style={{ marginTop: 6 }}>
            под твой запрос?
          </Script>
        </TopBlock>
      </AbsoluteFill>
    ),
  },
  {
    name: "Любовь",
    beats: 5,
    node: (
      <Request
        n="01"
        label="любовь"
        stone="РОЗОВЫЙ КВАРЦ"
        text={
          <>
            его называют камнем сердца —
            <br />к нежности и гармонии в паре
          </>
        }
        bg={
          <Bg
            src={`${P}/photo/p0064.jpg`}
            zoom={[1.08, 1.18]}
            position="50% 60%"
            filter={gradeSoft}
          />
        }
      />
    ),
  },
  {
    name: "Деньги",
    beats: 5,
    node: (
      <Request
        n="02"
        label="деньги"
        stone="ОЛИВИН + ДЗИ"
        text={
          <>
            считается камнем удачи,
            <br />
            Дзи «9 глаз» — символ изобилия
          </>
        }
        bg={
          <Bg
            src={`${P}/stock/50860.mp4`}
            video
            startFrom={1}
            zoom={[1.1, 1.02]}
          />
        }
        card={`${P}/photo/sq8207.jpg`}
      />
    ),
  },
  {
    name: "Энергия",
    beats: 5,
    node: (
      <Request
        n="03"
        label="энергия"
        stone="АПАТИТ + ДЗИ"
        text={
          <>
            заряжает и помогает
            <br />
            воплощать новые идеи
          </>
        }
        bg={
          <Bg
            src={`${P}/stock/45634.mp4`}
            video
            startFrom={2}
            zoom={[1.04, 1.12]}
            position="22% 50%"
          />
        }
        card={`${P}/photo/sq8210.jpg`}
      />
    ),
  },
  {
    name: "Уверенность",
    beats: 5,
    node: (
      <Request
        n="04"
        label="для мужчин"
        stone="ЛАВА + ДЗИ"
        text={
          <>
            камень вулкана — уверенность
            <br />и опора в делах
          </>
        }
        bg={
          <Bg
            src={`${P}/stock/50857.mp4`}
            video
            startFrom={0}
            zoom={[1.12, 1.02]}
          />
        }
        card={`${P}/photo/sq8247.jpg`}
      />
    ),
  },
  {
    name: "Финал",
    beats: 6,
    node: (
      <AbsoluteFill>
        <Bg
          src={`${P}/stock/17426.mp4`}
          video
          startFrom={1}
          zoom={[1.0, 1.08]}
          filter="brightness(.6) sepia(.15)"
          shade={0.8}
        />
        <Smoke opacity={0.25} startFrom={18} />
        <Dust seed="f2" count={36} />
        <Flash strength={0.4} />
        <TopBlock align="center">
          <Title size={86}>Не знаешь,</Title>
          <Script delay={8} size={92}>
            какой твой?
          </Script>
          <Body
            delay={14}
            size={42}
            style={{ marginTop: 26, color: ritual.creamSoft }}
          >
            подберём по запросу
            <br />
            или по дате рождения
          </Body>
        </TopBlock>
        <div style={{ position: "absolute", left: 96, right: 96, top: 1250 }}>
          <CodeWord word="ПОДБОР" note="напиши в комментариях" delay={22} />
        </div>
      </AbsoluteFill>
    ),
  },
];

export const REQUEST_FRAMES = totalFrames(scenes, REQUEST_BPM);

export const RequestReel: React.FC<{ textOnly?: boolean }> = ({
  textOnly = false,
}) => (
  <RitualRoot textOnly={textOnly}>
    <Timeline scenes={scenes} bpm={REQUEST_BPM} />
    {!textOnly && (
      <Music
        src={`${P}/music/valley-sunset.mp3`}
        start={10}
        total={REQUEST_FRAMES}
      />
    )}
  </RitualRoot>
);
