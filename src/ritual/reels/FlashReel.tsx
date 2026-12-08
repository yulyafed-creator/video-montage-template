import React from "react";
import { Sequence, useCurrentFrame } from "remotion";
import {
  Bg,
  Body,
  Dust,
  Flash,
  Kicker,
  Ornament,
  RitualRoot,
  Script,
  Smoke,
  Title,
  TopBlock,
  useTextOnly,
} from "../kit";
import { Music } from "../timeline";
import { fonts, ritual } from "../tokens";

// «Останови видео»: послания сменяются каждые STEP кадров жёсткой склейкой
// (без переходов), чтобы на паузе любой кадр читался целиком.
const P = "projects/selesti";
const INTRO = 75;
const STEP = 12; // 0,4 с на послание
const OUTRO = 90;

export type FlashProps = {
  textOnly?: boolean;
  kicker: string;
  title: string;
  script: string;
  messages: string[];
  bg: string;
  bgStart?: number;
  music: string;
  musicStart?: number;
  outro: string;
};

export const flashFrames = (n: number) => INTRO + n * STEP + OUTRO;

const Card: React.FC<{ n: number; text: string }> = ({ n, text }) => {
  const textOnly = useTextOnly();
  return (
    <div
      style={{
        position: "absolute",
        left: 130,
        right: 130,
        top: 640,
        height: 640,
        borderRadius: 28,
        border: textOnly ? "none" : `2px solid ${ritual.gold}`,
        background: textOnly ? "transparent" : "rgba(14,12,10,.62)",
        boxShadow: textOnly ? "none" : "0 30px 80px rgba(0,0,0,.55)",
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        justifyContent: "center",
        padding: "0 60px",
        textAlign: "center",
      }}
    >
      <div
        style={{
          fontFamily: fonts.sans,
          fontWeight: 500,
          fontSize: 26,
          letterSpacing: "0.4em",
          color: ritual.goldSoft,
        }}
      >
        № {String(n).padStart(2, "0")}
      </div>
      <div
        style={{
          fontFamily: fonts.title,
          fontSize: text.length > 60 ? 54 : 62,
          lineHeight: 1.2,
          color: ritual.cream,
          marginTop: 34,
        }}
      >
        {text}
      </div>
      <div style={{ marginTop: 40 }}>
        <Ornament glyph="☾" />
      </div>
    </div>
  );
};

const PauseHint: React.FC = () => {
  const f = useCurrentFrame();
  const o = 0.55 + 0.45 * Math.abs(Math.sin(f / 9));
  return (
    <div
      style={{
        position: "absolute",
        left: 96,
        right: 96,
        top: 1350,
        textAlign: "center",
        fontFamily: fonts.sans,
        fontWeight: 500,
        fontSize: 30,
        letterSpacing: "0.3em",
        color: ritual.goldSoft,
        opacity: o,
      }}
    >
      ❚❚ ПАУЗА
    </div>
  );
};

export const FlashReel: React.FC<FlashProps> = ({
  textOnly = false,
  kicker,
  title,
  script,
  messages,
  bg,
  bgStart = 0,
  music,
  musicStart = 0,
  outro,
}) => {
  const total = flashFrames(messages.length);
  const run = messages.length * STEP;
  return (
    <RitualRoot textOnly={textOnly}>
      <Bg src={bg} video startFrom={bgStart} zoom={[1.12, 1.0]} />
      <Smoke opacity={0.28} />
      <Dust seed="flash" count={40} />
      <Sequence durationInFrames={INTRO} name="Вступление">
        <TopBlock align="center" top={640}>
          <Kicker>{kicker}</Kicker>
          <Title delay={3} size={96} style={{ marginTop: 36 }}>
            {title}
          </Title>
          <Script delay={12} size={92} style={{ marginTop: 8 }}>
            {script}
          </Script>
        </TopBlock>
      </Sequence>
      <Sequence from={INTRO} durationInFrames={run} name="Послания">
        <Flash strength={0.5} dur={5} />
        {messages.map((m, i) => (
          <Sequence
            key={m}
            from={i * STEP}
            durationInFrames={STEP}
            layout="none"
          >
            <Card n={i + 1} text={m} />
          </Sequence>
        ))}
        <PauseHint />
      </Sequence>
      <Sequence from={INTRO + run} durationInFrames={OUTRO} name="Финал">
        <Flash strength={0.45} />
        <TopBlock align="center" top={700}>
          <Title size={80}>{outro}</Title>
          <Body delay={10} size={44} style={{ marginTop: 30 }}>
            напиши номер
            <br />в комментариях
          </Body>
        </TopBlock>
      </Sequence>
      {!textOnly && (
        <Music src={`${P}/music/${music}`} start={musicStart} total={total} />
      )}
    </RitualRoot>
  );
};

export const dayMessages = [
  "Не всё, что медленно, — неправильно. Корни растут в тишине.",
  "Сегодня можно сказать «нет» и не объяснять почему.",
  "Приятная новость придёт от того, о ком вы давно не думали.",
  "Отпустите контроль на час — и посмотрите, что сложится само.",
  "Ваше «я не готова» — уже начало готовности.",
  "Деньги приходят туда, где их ждут спокойно.",
  "Ответ найдётся в природе. Выйдите на улицу.",
  "Закончилось — значит, освободилось место.",
  "Похвалите себя за то, чего никто не заметил.",
  "Знак, который вы ждёте, уже был.",
  "Ваша мягкость — это сила.",
  "Сделайте одно дело просто ради удовольствия.",
  "Сомнение — это интуиция, которую не дослушали.",
  "Всё ваше вас найдёт. Не прячьтесь.",
  "Позвоните тому, о ком сегодня вспомнили.",
  "Маленький шаг сегодня важнее большого плана.",
];

export const weekMessages = [
  "Неделя порядка: закройте одно старое дело.",
  "Неделя честных разговоров: скажите вслух важное.",
  "Неделя отдыха без чувства вины.",
  "Неделя новых знакомств: скажите «да» приглашению.",
  "Неделя денег: пересмотрите, на что уходит энергия.",
  "Неделя тишины: меньше объяснять, больше слышать.",
  "Неделя смелости: сделайте то, что откладывали из страха.",
  "Неделя благодарности: замечайте, что уже есть.",
  "Неделя границ: ваше время — ваше.",
  "Неделя творчества: начните без идеального плана.",
  "Неделя заботы о теле: сон, вода, прогулки.",
  "Неделя знаков: доверяйте совпадениям.",
  "Неделя завершений: отпустите то, что держит.",
  "Неделя роста: возьмитесь за то, что кажется большим.",
  "Неделя близких: проведите вечер с теми, кого любите.",
  "Неделя мечты: запишите желание и сделайте первый шаг.",
];

export const MessageOfDayReel: React.FC<{ textOnly?: boolean }> = ({
  textOnly = false,
}) => (
  <FlashReel
    textOnly={textOnly}
    kicker="Послание дня"
    title="Останови видео —"
    script="это твоё послание"
    messages={dayMessages}
    bg={`${P}/stock/17426.mp4`}
    bgStart={1}
    music="yoga-song.mp3"
    musicStart={30}
    outro="Какое выпало тебе?"
  />
);

export const MessageOfWeekReel: React.FC<{ textOnly?: boolean }> = ({
  textOnly = false,
}) => (
  <FlashReel
    textOnly={textOnly}
    kicker="Послание недели"
    title="Останови видео —"
    script="твоя неделя"
    messages={weekMessages}
    bg={`${P}/stock/3350.mp4`}
    bgStart={4}
    music="relaxation-05.mp3"
    musicStart={40}
    outro="Какая неделя у тебя?"
  />
);

export const DAY_MSG_FRAMES = flashFrames(dayMessages.length);
export const WEEK_MSG_FRAMES = flashFrames(weekMessages.length);

export const dayMessages2 = [
  "Сегодня ваш день — даже если он начался не так.",
  "Скажите себе спасибо. Вы много прошли.",
  "Хорошее уже в пути. Не мешайте ему суетой.",
  "Выберите сегодня тишину вместо спора.",
  "Тот, кто нужен, сам сделает шаг навстречу.",
  "Сегодня интуиция громче логики — слушайте её.",
  "Позвольте себе попросить о помощи.",
  "Отложенное «потом» просит стать «сегодня».",
  "Ваше тело знает ответ. Прислушайтесь к нему.",
  "Сегодня отличный день, чтобы начать с малого.",
  "Не сравнивайте свой путь с чужим.",
  "Благодарность притягивает новые поводы для неё.",
  "Улыбнитесь незнакомцу — это вернётся.",
  "То, что тревожит, к вечеру станет яснее.",
  "Вы на своём месте. Просто дышите.",
  "Сегодня Вселенная отвечает «да».",
];

export const MessageOfDay2Reel: React.FC<{ textOnly?: boolean }> = ({
  textOnly = false,
}) => (
  <FlashReel
    textOnly={textOnly}
    kicker="Послание дня"
    title="Останови видео —"
    script="это твоё послание"
    messages={dayMessages2}
    bg={`${P}/stock/50867.mp4`}
    bgStart={2}
    music="just-chill.mp3"
    musicStart={20}
    outro="Какое выпало тебе?"
  />
);
