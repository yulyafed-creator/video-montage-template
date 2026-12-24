import type { ComponentProps } from "react";
import {
  AbsoluteFill,
  Html5Audio,
  Img,
  interpolate,
  OffthreadVideo,
  spring,
  staticFile,
  useCurrentFrame,
  useVideoConfig,
} from "remotion";
import { PlushTitle } from "./PlushTitle";
import { IG_FRAME } from "./Sketch";

// Ролик-список «теперь я умею» (24.12.2026): автор - символы в бежевом тоне - автор.
// План: reels/umeyu/plan.json, основа без текста: reels/umeyu/prepare.py.
type Scene = {
  at: number;
  id: string;
  text?: string[];
  x?: number;
  y?: number;
  light?: boolean;
  plate?: boolean;
};
type Plan = {
  end: number;
  intro: { lines: string[]; y: number };
  scenes: Scene[];
  titles: (Omit<ComponentProps<typeof PlushTitle>, "dir"> & { sub: string })[];
};

const CAPTION_FONT = "Montserrat";
const INK = "#2E211A";
const CREAM = "#FBF3E6";
const SAND = "#EFE4D2";

const Line = ({
  lines,
  x = 0,
  y,
  from,
  light,
  plate,
  still,
}: {
  lines: string[];
  x?: number;
  y: number;
  from: number;
  light?: boolean;
  plate?: boolean;
  still?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { fps } = useVideoConfig();
  const s = still
    ? 1
    : spring({
        frame: frame - from + 2,
        fps,
        config: { damping: 18, stiffness: 190 },
      });
  return (
    <div
      style={{
        position: "absolute",
        left: x,
        right: -x,
        top: y,
        display: "flex",
        justifyContent: "center",
        translate: `0 ${-50 + (1 - s) * 14}%`,
        opacity: interpolate(s, [0, 0.6], [0, 1], {
          extrapolateRight: "clamp",
        }),
      }}
    >
      <div
        style={{
          fontFamily: CAPTION_FONT,
          fontWeight: 700,
          fontSize: plate ? 62 : 76,
          lineHeight: 1.14,
          letterSpacing: "-0.01em",
          textAlign: "center",
          color: light ? CREAM : INK,
          textShadow: light
            ? "0 0 26px rgba(20,12,8,.75), 0 2px 10px rgba(20,12,8,.5)"
            : undefined,
          ...(plate
            ? {
                background: SAND,
                padding: "26px 44px 30px",
                borderRadius: 26,
                boxShadow: "0 10px 34px rgba(30,20,12,.22)",
              }
            : {}),
        }}
      >
        {lines.map((line) => (
          <div key={line}>{line}</div>
        ))}
      </div>
    </div>
  );
};

export const ListReel = ({
  dir,
  plan,
  person = true,
}: {
  dir: string;
  plan: Plan;
  person?: boolean;
}) => {
  const frame = useCurrentFrame();
  const { scenes, intro, titles, end } = plan;
  const i = scenes.filter((s) => frame >= s.at).length - 1;
  const scene = scenes[i];
  const last = scenes[i + 1]?.at ?? end;
  return (
    <AbsoluteFill>
      <OffthreadVideo src={staticFile(`${dir}/base.mp4`)} muted />
      <Html5Audio src={staticFile(`${dir}/base.mp4`)} />
      {i === 0 ? (
        <>
          <div style={IG_FRAME}>
            {titles.map(({ sub, ...title }) => (
              <PlushTitle key={sub} dir={`${dir}/abc/${sub}`} {...title} />
            ))}
          </div>
          {person ? (
            <Img
              src={staticFile(
                `${dir}/me/${String(frame).padStart(4, "0")}.png`,
              )}
              style={{ position: "absolute", width: 1080, height: 1920 }}
            />
          ) : null}
          <Line lines={intro.lines} y={intro.y} from={0} plate still />
        </>
      ) : null}
      {scene.text && frame < last ? (
        <Line
          key={scene.at}
          lines={scene.text}
          x={scene.x}
          y={scene.y ?? 960}
          from={scene.at}
          light={scene.light}
          plate={scene.plate}
        />
      ) : null}
    </AbsoluteFill>
  );
};
