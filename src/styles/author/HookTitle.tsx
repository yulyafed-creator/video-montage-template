import React from "react";

// Заголовок-хук автора: прямой Playfair, ключевое слово курсивом, тонкие
// кремовые уголки по бокам (утверждено автором 9.12.2026, вариант «B + C, 3»).
// Текст целиком в одном свойстве, чтобы правился в Studio:
//   «главный *навык*, / чтобы получить всё, / что ты хочешь»
//   « / » — перенос строки, *слово* — курсив.

const CORNERS = [
  { left: 0, top: 0, borderLeft: "2px solid", borderTop: "2px solid" },
  { right: 0, top: 0, borderRight: "2px solid", borderTop: "2px solid" },
  { left: 0, bottom: 0, borderLeft: "2px solid", borderBottom: "2px solid" },
  { right: 0, bottom: 0, borderRight: "2px solid", borderBottom: "2px solid" },
];

export const HookTitle = ({
  text,
  size = 56,
  accentSize = 66,
  color = "#F7F1E8",
  cornerColor = "#E7DCC9",
}: {
  text: string;
  size?: number;
  accentSize?: number;
  color?: string;
  cornerColor?: string;
}) => (
  <div
    style={{
      position: "relative",
      padding: "34px 50px",
      fontFamily: "HookSerif",
      fontWeight: 400,
      fontSize: size,
      lineHeight: 1.15,
      color,
      textAlign: "center",
      whiteSpace: "nowrap",
      textShadow: "0 2px 14px rgba(0,0,0,.85), 0 0 5px rgba(0,0,0,.75), 0 0 1px rgba(0,0,0,.9)",
    }}
  >
    {CORNERS.map((corner, i) => (
      <div
        key={i}
        style={{ position: "absolute", width: 30, height: 30, ...corner, borderColor: cornerColor, filter: "drop-shadow(0 1px 4px rgba(0,0,0,.6))" }}
      />
    ))}
    {text.split(" / ").map((line, i) => (
      <div key={i}>
        {line.split(/(\*[^*]+\*)/).map((part, j) =>
          part.startsWith("*") ? (
            <i key={j} style={{ fontSize: accentSize, color: "#ffffff" }}>
              {part.slice(1, -1)}
            </i>
          ) : (
            <React.Fragment key={j}>{part}</React.Fragment>
          ),
        )}
      </div>
    ))}
  </div>
);
