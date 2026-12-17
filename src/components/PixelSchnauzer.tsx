"use client";

import { useEffect, useState } from "react";

/**
 * Milly, Monicas Schnauzerdame, als flache Illustration im Memphis-Stil.
 * (Der Komponentenname bleibt aus Kompatibilität PixelSchnauzer.)
 */
export type DogMood = "idle" | "happy" | "sleep";

const G = "#8e93a8"; // Fell
const D = "#5b6075"; // Sattel, Ohr, Schwanz
const L = "#eef0f5"; // Bart, Beine
const F = "#cfd3df"; // ferne Beine

export function MillyArt({ mood = "idle" }: { mood?: DogMood }) {
  return (
    <svg viewBox="0 0 224 180" className={`block h-auto w-full ${mood === "happy" ? "dog-happy" : ""}`} aria-hidden>
      <ellipse cx="112" cy="170" rx="74" ry="6" fill="#1c1b3a" opacity=".08" />
      <path className={mood === "sleep" ? "" : "milly-tail"} d="M52 84 C42 68 40 50 46 40 C50 34 57 37 56 44 C54 56 58 68 64 78 Z" fill={D} />
      <path d="M66 112 C64 132 62 150 63 164 L76 164 C76 150 79 132 82 114 Z" fill={F} />
      <path d="M130 112 C129 132 128 150 129 164 L142 164 C142 150 144 132 146 114 Z" fill={F} />
      <path d="M128 92 C126 70 136 48 152 40 L176 56 C170 70 162 86 156 100 Z" fill={G} />
      <path d="M50 96 C50 76 66 68 88 68 L132 68 C150 68 160 80 160 98 C160 116 148 124 130 124 L78 124 C60 124 50 114 50 96 Z" fill={G} />
      <path d="M54 86 C58 74 70 68 88 68 L130 68 C140 68 146 70 150 74 C132 76 110 82 90 80 C74 79 62 82 54 86 Z" fill={D} />
      <path d="M78 108 C76 130 74 148 75 160 L77 164 L80 160 L83 164 L86 160 L89 164 L91 160 C91 146 94 128 97 112 Z" fill={L} />
      <path d="M140 106 C139 128 138 148 139 160 L141 164 L144 160 L147 164 L150 160 L153 164 L155 160 C155 146 157 128 159 108 Z" fill={L} />
      <path d="M84 122 L90 130 L96 123 L102 131 L108 123 L114 131 L120 123 L126 130 L132 122 Z" fill={F} />
      <path d="M136 62 C142 76 152 84 166 86 L168 76 C158 74 150 68 146 56 Z" fill="#f6a08c" />
      <circle cx="163" cy="89" r="4.5" fill="#ffd25e" />
      <path d="M142 38 C142 20 154 10 170 10 C184 10 192 18 194 28 L210 32 C217 34 218 48 212 52 L196 56 C192 66 182 70 170 70 C154 70 142 56 142 38 Z" fill={G} />
      <path d="M148 18 C146 8 154 2 162 4 C170 6 172 16 168 26 L160 34 C154 30 150 26 148 18 Z" fill={D} />
      <path d="M182 48 C192 48 206 50 216 52 C218 60 214 70 208 76 L206 84 L201 78 L197 88 L193 79 L188 87 L185 78 L179 83 L178 74 C172 70 172 54 182 48 Z" fill={L} />
      <ellipse cx="214" cy="43" rx="6" ry="5" fill="#1c1b3a" />
      <path d="M166 30 L170 24 L174 28 L178 21 L182 27 L187 21 L190 27 L196 23 L198 31 C190 30 180 32 170 36 Z" fill={L} />
      {mood === "sleep" ? (
        <path d="M177 41 Q182 45 187 41" stroke="#1c1b3a" strokeWidth="2.4" fill="none" strokeLinecap="round" />
      ) : mood === "happy" ? (
        <path d="M177 42 Q182 35 187 42" stroke="#1c1b3a" strokeWidth="2.6" fill="none" strokeLinecap="round" />
      ) : (
        <g className="dog-eyes">
          <circle cx="182" cy="39" r="4" fill="#1c1b3a" />
          <circle cx="183.4" cy="37.6" r="1.3" fill="#fff" />
        </g>
      )}
      <circle cx="170" cy="52" r="5" fill="#ff8fab" opacity=".55" />
      <g transform="translate(166 8) rotate(-10)">
        <path d="M0 0 L-14 -9 C-18 -4 -18 4 -14 9 Z" fill="#ff8fab" />
        <path d="M0 0 L14 -9 C18 -4 18 4 14 9 Z" fill="#ff8fab" />
        <circle r="4.5" fill="#ff5d8a" />
      </g>
    </svg>
  );
}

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

  const pet = () => {
    if (current === "sleep") return;
    setCurrent("happy");
    setTimeout(() => setCurrent(mood), 1500);
  };

  const text = bubbles?.length ? bubbles[bubble] : null;

  return (
    <div className={`relative inline-block select-none ${className}`} style={{ width: size }}>
      {text && (
        <div
          key={bubble}
          className={`absolute -top-11 ${bubbleSide === "right" ? "left-1/2" : "right-1/2"} z-10 whitespace-nowrap rounded-full bg-paper px-3.5 py-1.5 text-sm font-semibold shadow-[0_8px_20px_-10px_rgb(28_27_58/.45)] animate-[float_4s_ease-in-out_infinite]`}
          aria-live="polite"
        >
          {text}
        </div>
      )}
      <button type="button" onClick={pet} aria-label={label} className="block w-full cursor-pointer rounded-xl">
        <MillyArt mood={current} />
      </button>
      {current === "sleep" && (
        <span aria-hidden className="absolute -top-3 right-2 animate-float font-display text-lg font-bold text-ink-soft">z<span className="text-sm">z</span></span>
      )}
    </div>
  );
}
