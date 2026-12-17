"use client";

import { useEffect, useState } from "react";

/**
 * Milly, Monicas Schnauzerdame, als flache Illustration im Memphis-Stil.
 * (Der Komponentenname bleibt aus Kompatibilität PixelSchnauzer.)
 */
import { MillyPaths, type DogMood, type DogPose, type DogProp } from "./MillyPaths";
export type { DogMood, DogPose, DogProp };

export function MillyArt({ mood = "idle", pose = "stand", prop = "none" }: { mood?: DogMood; pose?: DogPose; prop?: DogProp }) {
  return (
    <svg viewBox="0 0 224 180" className={`block h-auto w-full ${mood === "happy" ? "dog-happy" : mood === "sad" ? "dog-sad" : ""}`} aria-hidden>
      <MillyPaths mood={mood} pose={pose} prop={prop} />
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
  pose = "stand",
  prop = "none",
}: {
  pose?: DogPose;
  prop?: DogProp;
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
        <MillyArt mood={current} pose={current === "happy" && pose === "sit" ? "beg" : pose} prop={prop} />
      </button>
      {current === "sleep" && (
        <span aria-hidden className="absolute right-0 top-[30%] animate-float font-display text-lg font-bold text-ink-soft">z<span className="text-sm">z</span></span>
      )}
    </div>
  );
}
