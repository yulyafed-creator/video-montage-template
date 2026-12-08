import { Composition } from "remotion";
import { FPS, H, W } from "./tokens";
import { STONES_FRAMES, StonesReel } from "./reels/StonesReel";
import { REQUEST_FRAMES, RequestReel } from "./reels/RequestReel";
import { HANDMADE_FRAMES, HandmadeReel } from "./reels/HandmadeReel";
import { DAY_FRAMES, StoneOfDayReel } from "./reels/StoneOfDayReel";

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
  </>
);
