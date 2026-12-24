import type { ComponentProps } from "react";
import { PlushTitle } from "./PlushTitle";
import { SceneReel } from "./SceneReel";

// Основной стиль автора (23.12.2026): готовая основа (камера, субтитры, мемы) и плюшевый
// заголовок за головой в начале. Рисованных картинок нет. План букв - reels/<ролик>/letters.json.
type Title = Omit<ComponentProps<typeof PlushTitle>, "dir"> & { sub: string };

export const LettersReel = ({ dir, person = true, titles, behind, ig = true }: { ig?: boolean; dir: string; person?: boolean; titles: Title[]; behind: number[][] }) => (
  <SceneReel
    dir={dir}
    person={person}
    ig={ig}
    behind={behind as [number, number][]}
    title={titles.map(({ sub, ...title }) => (
      <PlushTitle key={sub} dir={`${dir}/abc/${sub}`} {...title} />
    ))}
    back={null}
    front={null}
  />
);
