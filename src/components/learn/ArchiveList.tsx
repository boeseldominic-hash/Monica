"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { loadProgress } from "@/lib/exercises/local";
import { LEVELS, type Exercise } from "@/lib/exercises/types";

export type ArchiveItem = { ex: Exercise; given: string; correct: boolean; points: number; at: string };

/** Lernarchiv: gelöste Übungen mit eigener Antwort, Lösung und Erklärung. */
export function ArchiveList({ items }: { items: ArchiveItem[] | null }) {
  const t = useTranslations("learn");
  const [list, setList] = useState<ArchiveItem[]>(items ?? []);
  const [filter, setFilter] = useState<string>("all");

  useEffect(() => {
    if (!items) setList(loadProgress().archive);
  }, [items]);

  const shown = filter === "all" ? list : list.filter((a) => a.ex.level === filter);

  return (
    <div data-archive>
      <div className="flex flex-wrap gap-2">
        {["all", ...LEVELS].map((l) => (
          <button
            key={l}
            onClick={() => setFilter(l)}
            className={`rounded-full border border-ink/10 px-4 py-1 font-display font-bold ${filter === l ? "bg-ink text-cream" : "bg-paper"}`}
          >
            {l === "all" ? t("allLevels") : l}
          </button>
        ))}
      </div>
      {shown.length === 0 ? (
        <p className="card mt-6 p-8 text-lg">{t("archiveEmpty")}</p>
      ) : (
        <ul className="mt-6 grid gap-4">
          {shown.map((a) => (
            <li key={`${a.ex.id}-${a.at}`} className={`card p-5 ${a.correct ? "bg-paper" : "bg-coral-soft/50"}`}>
              <div className="flex flex-wrap items-center gap-2 text-xs font-bold">
                <span className="rounded-full border border-ink/10 bg-sun-soft px-2.5 py-0.5">{a.ex.level}</span>
                <span className="rounded-full border border-ink/10 bg-sky-soft px-2.5 py-0.5">{a.ex.topic}</span>
                <span className={`ml-auto rounded-full px-2.5 py-0.5 ${a.correct ? "bg-mint text-ink" : "bg-coral text-white"}`}>
                  {a.correct ? `✓ +${a.points}` : "✗"}
                </span>
              </div>
              <p className="mt-3 font-display text-xl font-bold">
                {a.ex.kind === "order"
                  ? a.ex.answer
                  : a.ex.kind === "match"
                    ? a.ex.explanation
                    : a.ex.kind === "dictation"
                      ? a.ex.answer
                      : a.ex.kind === "error"
                        ? `${a.ex.sentence} → ${a.ex.answer} → ${a.ex.hint}`
                        : a.ex.kind === "reading"
                      ? `${a.ex.passage?.title ?? ""}: ${a.ex.sentence} → ${a.ex.answer}`
                      : a.ex.sentence.replace("___", `[${a.ex.answer}]`)}
              </p>
              {!a.correct && a.ex.kind !== "match" && (
                <p className="mt-1 text-sm">
                  {t("yourAnswer")}: <span className="font-semibold line-through decoration-coral decoration-2">{a.given}</span>
                </p>
              )}
              {a.ex.kind !== "match" && <p className="mt-2 text-sm text-ink-soft">{a.ex.explanation}</p>}
              {a.ex.translation && <p className="mt-1 text-sm text-ink-soft italic">{a.ex.translation}</p>}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
