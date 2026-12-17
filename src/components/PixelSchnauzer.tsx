"use client";

import { useEffect, useMemo, useState } from "react";

/**
 * Platzhalter für den Pixel-Schnauzerdame "Milly" (Monicas Schnauzer hieß so).
 * Später durch ein gezeichnetes Sprite-Sheet ersetzen (siehe Plan).
 * Jede Zeile ist eine Pixelreihe; Buchstaben stehen für Farben.
 */
const BODY = [
  "...............GGGGGGGGG..",
  ".............DDGGGGGGGGGDD",
  ".............DDDGGGGGGGDDD",
  "..............DDGGGGGGGDD.",
  "..............GWWWGGGWWWG.",
  "..............GGEHGGGEHGG.",
  "..............GGGGNNNGGGG.",
  "..............GWWWWNWWWWG.",
  "..............WWWWWWWWWWW.",
  "...............WWWWPWWWW..",
  "....DDDDDDDDDDDRRRRYRRRR..",
  "...DGGGGGGGGGGGGGGGGGGD...",
  "...GGGGGGGGGGGGGGGGGGGG...",
  "...GGGGGGGGGGGGGGGGWWWG...",
  "...GGGGGGGGGGGGGGGGWWWG...",
  "....GGGGGGGGGGGGGGGWWG....",
  "....WW.WW.........WW.WW...",
  "....WW.WW.........WW.WW...",
  "...WWW.WWW.......WWW.WWW..",
];

// Rosa Schleife auf dem Kopf (Milly ist eine Schnauzerdame)
const BOW: [number, number, string][] = [
  [18, -2, "B"], [18, -1, "B"], [19, -1, "B"], [19, -2, "B"],
  [20, -1, "R"],
  [21, -1, "B"], [22, -1, "B"], [21, -2, "B"], [22, -2, "B"],
];

const TAIL: [number, number][] = [
  [1, 5],
  [1, 6],
  [2, 6],
  [2, 7],
  [2, 8],
  [3, 8],
  [3, 9],
];

const COLORS: Record<string, string> = {
  D: "#4b4e5e",
  G: "#8c90a3",
  W: "#f1f2f6",
  E: "#1e1b3a",
  H: "#ffffff",
  N: "#1e1b3a",
  P: "#ff7a9a",
  R: "#ff5d3a",
  Y: "#ffc53d",
  B: "#ff7a9a",
};
const OUTLINE = "#1e1b3a";

type Px = { x: number; y: number; c: string };

function outlineFor(filled: Set<string>): Px[] {
  const out: Px[] = [];
  const seen = new Set<string>();
  for (const key of filled) {
    const [x, y] = key.split(",").map(Number);
    for (const [dx, dy] of [
      [1, 0],
      [-1, 0],
      [0, 1],
      [0, -1],
    ]) {
      const k = `${x + dx},${y + dy}`;
      if (!filled.has(k) && !seen.has(k)) {
        seen.add(k);
        out.push({ x: x + dx, y: y + dy, c: OUTLINE });
      }
    }
  }
  return out;
}

export type DogMood = "idle" | "happy" | "sleep";

export function PixelSchnauzer({
  size = 160,
  mood = "idle",
  bubbles,
  bubbleSide = "right",
  className = "",
  label = "Milly",
}: {
  size?: number;
  mood?: DogMood;
  bubbles?: string[];
  bubbleSide?: "left" | "right";
  className?: string;
  label?: string;
}) {
  const [current, setCurrent] = useState<DogMood>(mood);
  const [bubble, setBubble] = useState(0);

  useEffect(() => setCurrent(mood), [mood]);

  useEffect(() => {
    if (!bubbles?.length) return;
    const id = setInterval(() => setBubble((b) => (b + 1) % bubbles.length), 3800);
    return () => clearInterval(id);
  }, [bubbles]);

  const { body, eyes, tongue, tail, tailOutline, bodyOutline } = useMemo(() => {
    const body: Px[] = [];
    const eyes: Px[] = [];
    const tongue: Px[] = [];
    const filled = new Set<string>();
    BODY.forEach((row, y) =>
      [...row].forEach((ch, x) => {
        if (ch === ".") return;
        filled.add(`${x},${y}`);
        const px = { x, y, c: COLORS[ch] };
        if (ch === "E" || ch === "H") eyes.push(px);
        else if (ch === "P") tongue.push(px);
        else body.push(px);
      }),
    );
    BOW.forEach(([x, y, ch]) => {
      filled.add(`${x},${y}`);
      body.push({ x, y, c: COLORS[ch] });
    });
    const tailSet = new Set(TAIL.map(([x, y]) => `${x},${y}`));
    const tail = TAIL.map(([x, y]) => ({ x, y, c: COLORS.D }));
    // Schwanz-Umriss ohne die Stellen, die der Körper schon abdeckt
    const tailOutline = outlineFor(tailSet).filter((p) => !filled.has(`${p.x},${p.y}`));
    return { body, eyes, tongue, tail, tailOutline, bodyOutline: outlineFor(filled) };
  }, []);

  const pet = () => {
    if (current === "sleep") return;
    setCurrent("happy");
    setTimeout(() => setCurrent(mood), 1500);
  };

  const rect = (p: Px, i: number) => <rect key={i} x={p.x} y={p.y} width={1.02} height={1.02} fill={p.c} />;

  const text = bubbles?.length ? bubbles[bubble] : null;

  return (
    <div className={`relative inline-block select-none ${className}`} style={{ width: size }}>
      {text && (
        <div
          key={bubble}
          className={`absolute -top-12 ${bubbleSide === "right" ? "left-1/2" : "right-1/2"} z-10 whitespace-nowrap rounded-xl border border-ink/15 bg-paper px-3 py-1.5 font-pixel text-sm shadow-[3px_3px_0_0_var(--color-ink)] animate-[float_4s_ease-in-out_infinite]`}
          aria-live="polite"
        >
          {text}
        </div>
      )}
      <button
        type="button"
        onClick={pet}
        aria-label={label}
        className="block w-full cursor-pointer rounded-xl"
      >
        <svg
          viewBox="-1 -3 28 23"
          width={size}
          height={(size * 23) / 28}
          shapeRendering="crispEdges"
          className={current === "happy" ? "dog-happy" : ""}
          aria-hidden
        >
          {current !== "sleep" && (
            <g className="dog-tail">
              {tailOutline.map(rect)}
              {tail.map(rect)}
            </g>
          )}
          {bodyOutline.map(rect)}
          {body.map(rect)}
          {current === "sleep" ? (
            <g>
              <rect x={16} y={5.5} width={2} height={0.6} fill={OUTLINE} />
              <rect x={21} y={5.5} width={2} height={0.6} fill={OUTLINE} />
            </g>
          ) : (
            <g className="dog-eyes">{eyes.map(rect)}</g>
          )}
          {current === "sleep" ? (
            tongue.map((p, i) => rect({ ...p, c: COLORS.W }, i))
          ) : (
            <g className="dog-tongue">{tongue.map(rect)}</g>
          )}
        </svg>
      </button>
      {current === "sleep" && (
        <svg aria-hidden viewBox="0 0 11 8" className="absolute -top-6 right-0 h-8 w-auto animate-float fill-ink-soft" shapeRendering="crispEdges"><rect x="0" y="4" width="1" height="1" /><rect x="0" y="7" width="1" height="1" /><rect x="1" y="4" width="1" height="1" /><rect x="1" y="6" width="1" height="1" /><rect x="1" y="7" width="1" height="1" /><rect x="2" y="4" width="1" height="1" /><rect x="2" y="5" width="1" height="1" /><rect x="2" y="7" width="1" height="1" /><rect x="3" y="4" width="1" height="1" /><rect x="3" y="7" width="1" height="1" /><rect x="6" y="0" width="1" height="1" /><rect x="6" y="4" width="1" height="1" /><rect x="7" y="0" width="1" height="1" /><rect x="7" y="3" width="1" height="1" /><rect x="7" y="4" width="1" height="1" /><rect x="8" y="0" width="1" height="1" /><rect x="8" y="2" width="1" height="1" /><rect x="8" y="4" width="1" height="1" /><rect x="9" y="0" width="1" height="1" /><rect x="9" y="1" width="1" height="1" /><rect x="9" y="4" width="1" height="1" /><rect x="10" y="0" width="1" height="1" /><rect x="10" y="4" width="1" height="1" /></svg>
      )}
    </div>
  );
}
