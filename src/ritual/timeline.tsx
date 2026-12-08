import React from "react";
import { Audio, Sequence, interpolate, staticFile } from "remotion";
import { FPS, beat } from "./tokens";

export type Scene = { beats: number; node: React.ReactNode; name: string };

/** Кадры начала каждой сцены: склейки стоят точно на долях такта. */
export const cuts = (scenes: Scene[], bpm: number) => {
  const b = beat(bpm);
  let acc = 0;
  return scenes.map((s) => {
    const from = Math.round(acc * b);
    acc += s.beats;
    return { from, to: Math.round(acc * b) };
  });
};

export const totalFrames = (scenes: Scene[], bpm: number) =>
  Math.round(scenes.reduce((a, s) => a + s.beats, 0) * beat(bpm));

export const Timeline: React.FC<{ scenes: Scene[]; bpm: number }> = ({
  scenes,
  bpm,
}) => (
  <>
    {cuts(scenes, bpm).map((c, i) => (
      <Sequence
        key={scenes[i].name}
        name={scenes[i].name}
        from={c.from}
        durationInFrames={c.to - c.from}
      >
        {scenes[i].node}
      </Sequence>
    ))}
  </>
);

/** Музыка: мягкий вход и уход. `start` — секунда трека, с которой начинаем. */
export const Music: React.FC<{
  src: string;
  start: number;
  total: number;
  volume?: number;
}> = ({ src, start, total, volume = 0.9 }) => (
  <Audio
    src={staticFile(src)}
    startFrom={Math.round(start * FPS)}
    volume={(f) =>
      volume *
      interpolate(f, [0, 8, total - 36, total - 2], [0, 1, 1, 0], {
        extrapolateLeft: "clamp",
        extrapolateRight: "clamp",
      })
    }
  />
);
