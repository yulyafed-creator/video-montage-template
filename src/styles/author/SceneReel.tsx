import type { ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { Clock, Page } from "./Sketch";

const Me = ({ dir, behind }: { dir: string; behind: [number, number][] }) => {
  const frame = useCurrentFrame();
  if (!behind.some(([a, b]) => frame >= a && frame < b)) return null;
  return <Img src={staticFile(`${dir}/me/${String(frame).padStart(4, "0")}.png`)} style={{ position: "absolute", width: 1080, height: 1920 }} />;
};

/** Рисованный ролик: основа, сценки за ведущей, вырезанная ведущая на кадрах behind, сценки спереди. */
export const SceneReel = ({ dir, person, behind, back, front, ink, title }: { ink?: number; title?: ReactNode; dir: string; person: boolean; behind: [number, number][]; back: ReactNode; front: ReactNode }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(`${dir}/base.mp4`)} muted />
    <Html5Audio src={staticFile(`${dir}/base.mp4`)} />
    <Clock>
      {title}
      <Page ink={ink}>{back}</Page>
      {person ? <Me dir={dir} behind={behind} /> : null}
      <Page ink={ink}>{front}</Page>
    </Clock>
  </AbsoluteFill>
);
