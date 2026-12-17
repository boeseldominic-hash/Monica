"use client";

import { useState } from "react";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";

export type QuizItem = { q: string; options: string[]; answer: string; why: string };

/** Mini-Test am Ende einer Lektion. data-Attribute für die statische Vorschau. */
export function GrammarQuiz({
  items,
  labels,
}: {
  items: QuizItem[];
  labels: { correct: string; incorrect: string; score: string; retry: string; perfect: string };
}) {
  const [picked, setPicked] = useState<(string | null)[]>(() => items.map(() => null));
  const done = picked.every((p) => p !== null);
  const right = picked.filter((p, i) => p === items[i].answer).length;

  return (
    <div data-quiz data-correct={labels.correct} data-incorrect={labels.incorrect} className="mt-5 grid gap-4">
      {items.map((it, i) => {
        const p = picked[i];
        return (
          <div key={i} data-quiz-item data-answer={it.answer} className="card p-5">
            <p className="font-display text-xl" lang="de">
              <span className="mr-2 font-pixel text-sm text-ink-soft">{i + 1}.</span>
              {it.q}
            </p>
            <div className="mt-4 flex flex-wrap gap-2">
              {it.options.map((o) => {
                const state = p === null ? "bg-paper" : o === it.answer ? "bg-mint" : o === p ? "bg-coral-soft line-through" : "bg-paper opacity-50";
                return (
                  <button
                    key={o}
                    type="button"
                    data-opt={o}
                    disabled={p !== null}
                    onClick={() => setPicked((arr) => arr.map((x, j) => (j === i ? o : x)))}
                    className={`rounded-xl border border-ink/10 px-4 py-2 font-semibold transition-transform enabled:hover:-translate-y-0.5 ${state}`}
                  >
                    <span lang="de">{o}</span>
                  </button>
                );
              })}
            </div>
            <p data-feedback hidden={p === null} className="mt-3">
              <strong className={p === it.answer ? "text-[#137a62]" : "text-[#c23a1a]"} data-verdict>
                {p === it.answer ? labels.correct : labels.incorrect}
              </strong>{" "}
              <span className="text-ink-soft">{it.why}</span>
            </p>
          </div>
        );
      })}
      <div
        data-quiz-result
        data-score-template={labels.score}
        data-perfect={labels.perfect}
        hidden={!done}
        className="flex flex-wrap items-center gap-4 rounded-3xl border border-ink/10 bg-sun-soft p-5"
      >
        <PixelSchnauzer size={80} pose="sit" prop="glasses" mood={done && right === items.length ? "happy" : "idle"} />
        <p className="flex-1 font-display text-xl font-bold" data-score>
          {right === items.length ? labels.perfect : labels.score.replace("{n}", String(right)).replace("{total}", String(items.length))}
        </p>
        <button type="button" data-retry onClick={() => setPicked(items.map(() => null))} className="btn btn-light">
          {labels.retry}
        </button>
      </div>
    </div>
  );
}
