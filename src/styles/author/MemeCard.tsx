import { Img, interpolate, staticFile, useCurrentFrame, useVideoConfig } from "remotion";

// Мем в ролике автора (утверждено 9.12.2026): всегда по центру, в бежевой
// рамке-паспарту с мягкой тенью; за ним — её же кадр, размытый и затемнённый
// (размытие делает композиция, см. import-video.py --memes). Появляется и
// уходит мягко, за 6 кадров, — без вспышки.

// cut — мем заканчивается вместе с кадром, без затухания (автор 11.12.2026).
// instant — мем уже на первом кадре ролика (тест «мем с первого кадра»), без появления.
export const MemeCard = ({ src, width, cut = false, instant = false }: { src: string; width: number; cut?: boolean; instant?: boolean }) => {
  const frame = useCurrentFrame();
  const { durationInFrames } = useVideoConfig();
  const show = Math.min(
    instant ? 1 : interpolate(frame, [0, 6], [0, 1], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
    cut ? 1 : interpolate(frame, [durationInFrames - 6, durationInFrames], [1, 0], { extrapolateLeft: "clamp", extrapolateRight: "clamp" }),
  );
  return (
    <div
      style={{
        position: "absolute",
        left: "50%",
        top: 820,
        translate: "-50% -50%",
        scale: String(0.94 + 0.06 * show),
        opacity: show,
        background: "#E7DCC9",
        padding: 22,
        borderRadius: 26,
        boxShadow: "0 30px 80px rgba(0,0,0,.55)",
      }}
    >
      <Img src={staticFile(src)} style={{ display: "block", width, borderRadius: 12 }} />
    </div>
  );
};
