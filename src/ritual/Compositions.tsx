import { Composition } from "remotion";
import { FPS, H, W } from "./tokens";
import { PostCard } from "./PostCard";
import { lightReels } from "./light/LightReels";
import {
  Apatite,
  Gift,
  Lava,
  Olivine,
  RoseQuartz,
  StoneOfWeek,
} from "./reels/StoneDays";
import { STONES_FRAMES, StonesReel } from "./reels/StonesReel";
import { REQUEST_FRAMES, RequestReel } from "./reels/RequestReel";
import { HANDMADE_FRAMES, HandmadeReel } from "./reels/HandmadeReel";
import { DAY_FRAMES, StoneOfDayReel } from "./reels/StoneOfDayReel";
import {
  DAY_MSG_FRAMES,
  MessageOfDay2Reel,
  MessageOfDayReel,
  MessageOfWeekReel,
  WEEK_MSG_FRAMES,
} from "./reels/FlashReel";

// Рилс стиля «Ритуал» (Selesti Soul). Материалы лежат в public/projects/selesti
// (в git не попадают) — без них композиции откроются, но не отрисуются.
const common = {
  fps: FPS,
  width: W,
  height: H,
  defaultProps: { textOnly: false },
};

export const RitualCompositions = () => (
  <>
    {lightReels.map((r) => (
      <Composition
        key={r.id}
        id={r.id}
        component={r.component}
        durationInFrames={r.frames}
        {...common}
      />
    ))}
    <Composition
      id="Selesti-1-Stones"
      component={StonesReel}
      durationInFrames={STONES_FRAMES}
      {...common}
    />
    <Composition
      id="Selesti-2-Request"
      component={RequestReel}
      durationInFrames={REQUEST_FRAMES}
      {...common}
    />
    <Composition
      id="Selesti-3-Handmade"
      component={HandmadeReel}
      durationInFrames={HANDMADE_FRAMES}
      {...common}
    />
    <Composition
      id="Selesti-4-StoneOfDay"
      component={StoneOfDayReel}
      durationInFrames={DAY_FRAMES}
      {...common}
    />
    <Composition
      id="Selesti-5-MessageOfDay"
      component={MessageOfDayReel}
      durationInFrames={DAY_MSG_FRAMES}
      {...common}
    />
    <Composition
      id="Selesti-7-MessageOfDay2"
      component={MessageOfDay2Reel}
      durationInFrames={DAY_MSG_FRAMES}
      {...common}
    />
    <Composition
      id="Ritual-PostCard"
      component={PostCard}
      durationInFrames={60}
      fps={FPS}
      width={1080}
      height={1350}
      defaultProps={{
        bg: "projects/selesti/photo/p0073.jpg",
        kicker: "Selesti Soul",
        title: "Мы вернулись",
        script: "с новыми камнями",
      }}
    />
    <Composition
      id="Selesti-6-MessageOfWeek"
      component={MessageOfWeekReel}
      durationInFrames={WEEK_MSG_FRAMES}
      {...common}
    />
    <Composition
      id="Selesti-8-RoseQuartz"
      component={RoseQuartz.C}
      durationInFrames={RoseQuartz.total}
      {...common}
    />
    <Composition
      id="Selesti-9-Olivine"
      component={Olivine.C}
      durationInFrames={Olivine.total}
      {...common}
    />
    <Composition
      id="Selesti-10-Lava"
      component={Lava.C}
      durationInFrames={Lava.total}
      {...common}
    />
    <Composition
      id="Selesti-11-Apatite"
      component={Apatite.C}
      durationInFrames={Apatite.total}
      {...common}
    />
    <Composition
      id="Selesti-12-Gift"
      component={Gift.C}
      durationInFrames={Gift.total}
      {...common}
    />
    <Composition
      id="Selesti-13-StoneOfWeek"
      component={StoneOfWeek.C}
      durationInFrames={StoneOfWeek.total}
      {...common}
    />
  </>
);
