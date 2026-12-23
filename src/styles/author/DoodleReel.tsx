import { AbsoluteFill, Html5Audio, Img, OffthreadVideo, Sequence, staticFile, useCurrentFrame } from "remotion";
import { Doodles, type DoodleItem } from "./Doodles";

// Второй слой рисованного ролика: готовая основа (камера, субтитры, заголовок), рисунки за
// автором, вырезанный автор (scripts/cut-person.py), рисунки спереди. План - reels/<ролик>/plan.json.
export type DoodleScene = { start: number; end: number; back?: DoodleItem[]; front?: DoodleItem[] };

const Me = ({ dir, from }: { dir: string; from: number }) => {
  const frame = useCurrentFrame() + from;
  return <Img src={staticFile(`${dir}/${String(frame).padStart(4, "0")}.png`)} style={{ position: "absolute", width: 1080, height: 1920 }} />;
};

export const DoodleReel = ({ base, me, scenes }: { base: string; me: string; scenes: DoodleScene[] }) => (
  <AbsoluteFill>
    <OffthreadVideo src={staticFile(base)} muted />
    <Html5Audio src={staticFile(base)} />
    {scenes.map((scene, i) => {
      const from = Math.round(scene.start * 30);
      return (
        <Sequence key={i} name={`Рисунки ${i + 1}`} from={from} durationInFrames={Math.round(scene.end * 30) - from}>
          {scene.back ? <Doodles items={scene.back} /> : null}
          {scene.back ? <Me dir={me} from={from} /> : null}
          {scene.front ? <Doodles items={scene.front} /> : null}
        </Sequence>
      );
    })}
  </AbsoluteFill>
);
