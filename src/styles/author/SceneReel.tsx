import type { ReactNode } from "react";
import { AbsoluteFill, Html5Audio, Img, OffthreadVideo, staticFile, useCurrentFrame } from "remotion";
import { Clock, IG_FRAME, Page } from "./Sketch";

const Me = ({ dir, behind }: { dir: string; behind: [number, number][] }) => {
  const frame = useCurrentFrame();
  if (!behind.some(([a, b]) => frame >= a && frame < b)) return null;
  return <Img src={staticFile(`${dir}/me/${String(frame).padStart(4, "0")}.png`)} style={{ position: "absolute", width: 1080, height: 1920 }} />;
};

/** Рисованный ролик: основа, сценки за ведущей, вырезанная ведущая на кадрах behind, сценки спереди. */
export const SceneReel = ({ dir, person, behind, back, front, ink, title, ig = false }: { ig?: boolean; ink?: number; title?: ReactNode; dir: string; person: boolean; behind: [number, number][]; back: ReactNode; front: ReactNode }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(`${dir}/base.mp4`)} muted />
    <Html5Audio src={staticFile(`${dir}/base.mp4`)} />
    <Clock>
      <div style={ig ? IG_FRAME : undefined}>
        {title}
        <Page ink={ink}>{back}</Page>
      </div>
      {person ? <Me dir={dir} behind={behind} /> : null}
      <div style={ig ? IG_FRAME : undefined}>
        <Page ink={ink}>{front}</Page>
      </div>
    </Clock>
  </AbsoluteFill>
);
