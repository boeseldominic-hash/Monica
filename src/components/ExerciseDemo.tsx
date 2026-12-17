"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PixelSchnauzer } from "./PixelSchnauzer";

/** Mini-Übung auf der Landing Page als Vorgeschmack auf die Lernplattform. */
export function ExerciseDemo({
  question,
  options,
  correctIndex,
  correctText,
  wrongText,
  tryLabel,
}: {
  question: string;
  options: string[];
  correctIndex: number;
  correctText: string;
  wrongText: string;
  tryLabel: string;
}) {
  const [picked, setPicked] = useState<number | null>(null);
  const isRight = picked === correctIndex;
  const [before, after] = question.split("___");

  return (
    <div className="card relative overflow-hidden bg-paper p-6 sm:p-8" data-demo data-correct={correctIndex} data-ok={correctText} data-ko={wrongText}>
      <div className="mb-4 flex items-center justify-between">
        <span className="rounded-full border border-ink/15 bg-sky-soft px-3 py-0.5 text-xs font-bold">A2 · Dativ</span>
        <span className="font-pixel text-sm text-ink-soft">{tryLabel}</span>
      </div>
      <p className="font-display text-2xl font-bold sm:text-3xl">
        {before}
        <span
          data-blank
          className={`mx-1 inline-block min-w-16 rounded-lg border-b-4 px-2 text-center ${
            picked === null ? "border-ink/30" : isRight ? "border-mint bg-mint-soft" : "border-coral bg-coral-soft"
          }`}
        >
          {picked === null ? " " : options[picked]}
        </span>
        {after}
      </p>
      <div className="mt-6 flex flex-wrap gap-3">
        {options.map((o, i) => (
          <button
            key={o}
            type="button"
            data-opt={i}
            onClick={() => setPicked(i)}
            className={`btn !px-6 font-display text-lg ${
              picked === i ? (isRight ? "bg-mint text-ink" : "bg-coral text-white") : "btn-light"
            }`}
          >
            {o}
          </button>
        ))}
      </div>
      <div className="mt-6 flex min-h-24 items-end gap-4">
        <PixelSchnauzer size={110} mood={picked === null ? "idle" : isRight ? "happy" : "idle"} />
        {/* Für die statische Vorschau ohne React (scripts/export-preview.py) */}
        <p data-feedback hidden className="mb-4 rounded-2xl border border-ink/15 px-4 py-2 text-sm font-semibold" />
        <AnimatePresence mode="wait">
          {picked !== null && (
            <motion.p
              key={picked}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`mb-4 rounded-2xl border border-ink/15 px-4 py-2 text-sm font-semibold ${isRight ? "bg-mint-soft" : "bg-coral-soft"}`}
            >
              {isRight ? correctText : wrongText}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
