import React from "react";
import { AbsoluteFill } from "remotion";
import {
  Bg,
  Dust,
  Kicker,
  Ornament,
  PhotoCard,
  RitualRoot,
  Script,
  Smoke,
  Title,
} from "./kit";
import { fonts, ritual } from "./tokens";

// Картинка к текстовому посту (1080×1350, 4:5): фон из фото бренда или природы,
// заголовок по центру, внизу — надпись бренда. Рендерится как still.
export type PostCardProps = {
  bg: string;
  video?: boolean;
  bgStart?: number;
  position?: string;
  kicker: string;
  title: string;
  script?: string;
  card?: string;
  dark?: number;
};

export const PostCard: React.FC<PostCardProps> = ({
  bg,
  video = false,
  bgStart = 2,
  position = "50% 50%",
  kicker,
  title,
  script,
  card,
  dark = 0.62,
}) => (
  <RitualRoot>
    <Bg
      src={bg}
      video={video}
      startFrom={bgStart}
      zoom={[1.04, 1.04]}
      position={position}
      filter={`saturate(.88) contrast(1.06) brightness(${dark}) sepia(.16)`}
      shade={0.6}
    />
    <Smoke opacity={0.18} />
    <Dust seed={title} count={34} />
    {card && (
      <PhotoCard
        src={card}
        width={520}
        height={520}
        cx={540}
        cy={930}
        delay={-30}
        zoom={[1, 1]}
      />
    )}
    <AbsoluteFill
      style={{
        alignItems: "center",
        justifyContent: card ? "flex-start" : "center",
        paddingTop: card ? 190 : 0,
        textAlign: "center",
      }}
    >
      <div style={{ padding: "0 96px" }}>
        <Kicker delay={-30}>{kicker}</Kicker>
        <Title
          delay={-30}
          size={title.length > 18 ? 84 : 100}
          style={{ marginTop: 30 }}
        >
          {title}
        </Title>
        {script && (
          <Script delay={-30} size={88} style={{ marginTop: 6 }}>
            {script}
          </Script>
        )}
      </div>
    </AbsoluteFill>
    <div
      style={{
        position: "absolute",
        left: 0,
        right: 0,
        bottom: 70,
        textAlign: "center",
      }}
    >
      <Ornament delay={-30} glyph="☾" />
      <div
        style={{
          fontFamily: fonts.title,
          fontSize: 34,
          letterSpacing: "0.3em",
          color: ritual.cream,
          marginTop: 14,
        }}
      >
        SELESTI SOUL
      </div>
    </div>
  </RitualRoot>
);
