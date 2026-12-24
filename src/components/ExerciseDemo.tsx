"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { PixelSchnauzer } from "./PixelSchnauzer";

export type Demo = { level: string; question: string; options: string[]; correct: number; ok: string; ko: string };

const NEXT_IDLE = 6000; // ohne Antwort weiter nach 6 s
const NEXT_ANSWERED = 4500; // nach einer Antwort weiter nach 4,5 s

/**
 * Mini-Übung auf der Landing Page: wechselt automatisch zwischen Beispielen aus verschiedenen Niveaus.
 * Beim Draufzeigen hält sie an. Für die statische Vorschau baut scripts/export-preview.py (DEMO) dasselbe ohne React nach,
 * deshalb die data-Attribute.
 */
export function ExerciseDemo({ demos, tryLabel }: { demos: Demo[]; tryLabel: string }) {
  const [idx, setIdx] = useState(0);
  const [picked, setPicked] = useState<number | null>(null);
  const [hover, setHover] = useState(false);
  const d = demos[idx];
  const isRight = picked === d.correct;
  const [before, after] = d.question.split("___");

  useEffect(() => {
    if (hover && picked === null) return;
    const t = setTimeout(() => {
      setPicked(null);
      setIdx((i) => (i + 1) % demos.length);
    }, picked === null ? NEXT_IDLE : NEXT_ANSWERED);
    return () => clearTimeout(t);
  }, [idx, picked, hover, demos.length]);

  const go = (i: number) => {
    setPicked(null);
    setIdx(i);
  };

  return (
    <div
      className="card relative overflow-hidden bg-paper p-6 sm:p-8"
      data-demo
      data-demos={JSON.stringify(demos)}
      onMouseEnter={() => setHover(true)}
      onMouseLeave={() => setHover(false)}
    >
      <div className="mb-4 flex items-center justify-between">
        <span data-level className="rounded-full border border-ink/10 bg-sky-soft px-3 py-0.5 text-xs font-bold">{d.level}</span>
        <span className="font-pixel text-sm text-ink-soft">{tryLabel}</span>
      </div>
      <AnimatePresence mode="wait" initial={false}>
        <motion.div key={idx} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} transition={{ duration: 0.25 }} data-body>
          <p className="font-display text-2xl font-bold sm:text-3xl">
            <span data-before>{before}</span>
            <span
              data-blank
              className={`mx-1 inline-block min-w-16 rounded-lg border-b-4 px-2 text-center ${
                picked === null ? "border-ink/30" : isRight ? "border-mint bg-mint-soft" : "border-coral bg-coral-soft"
              }`}
            >
              {picked === null ? " " : d.options[picked]}
            </span>
            <span data-after>{after}</span>
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            {d.options.map((o, i) => (
              <button
                key={o}
                type="button"
                data-opt={i}
                onClick={() => setPicked(i)}
                className={`btn !px-6 font-display text-lg ${picked === i ? (isRight ? "bg-mint text-ink" : "bg-coral text-white") : "btn-light"}`}
              >
                {o}
              </button>
            ))}
          </div>
        </motion.div>
      </AnimatePresence>
      <div className="mt-6 flex min-h-24 items-end gap-4">
        <PixelSchnauzer size={110} mood={picked === null ? "idle" : isRight ? "happy" : "sad"} />
        <p data-feedback hidden className="mb-4 rounded-2xl border border-ink/10 px-4 py-2 text-sm font-semibold" />
        <AnimatePresence mode="wait">
          {picked !== null && (
            <motion.p
              key={`${idx}-${picked}`}
              initial={{ opacity: 0, x: -10 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0 }}
              className={`mb-4 rounded-2xl border border-ink/10 px-4 py-2 text-sm font-semibold ${isRight ? "bg-mint-soft" : "bg-coral-soft"}`}
            >
              {isRight ? d.ok : d.ko}
            </motion.p>
          )}
        </AnimatePresence>
      </div>
      <div className="absolute bottom-2 right-3 flex">
        {demos.map((x, i) => (
          <button
            key={x.level}
            type="button"
            data-dot={i}
            aria-label={x.level}
            onClick={() => go(i)}
            className="group flex h-10 min-w-8 items-center justify-center px-1"
          >
            <span className={`block h-2.5 rounded-full transition-all ${i === idx ? "w-6 bg-ink" : "w-2.5 bg-ink/20 group-hover:bg-ink/40"}`} />
          </button>
        ))}
      </div>
    </div>
  );
}
