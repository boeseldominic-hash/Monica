"use client";

import { useEffect, useMemo, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { loadProgress } from "@/lib/exercises/local";
import VOCAB from "@/content/pool/vokabeln.json";
import type { SrsCard } from "@/lib/exercises/srs";
import { LEVELS } from "@/lib/exercises/types";
import { collectVocab, translateVocab, VOCAB_GROUPS } from "@/lib/exercises/vocab";
import type { ArchiveItem } from "./ArchiveList";
import { VocabTrainer } from "./VocabTrainer";

const COLORS: Record<string, string> = { A1: "bg-mint-soft", A2: "bg-sky-soft", B1: "bg-coral-soft", B2: "bg-sun-soft", C1: "bg-mint-soft", C2: "bg-sky-soft", MED: "bg-coral-soft", TECH: "bg-sky-soft", JUR: "bg-sun-soft" };

/** Meine Vokabeln: alle Wörter aus gelösten Zuordnen-Übungen, nach Niveau A1–C2 sortiert, mit Übersetzung. */
export function VocabList({ items, srs = null }: { items: ArchiveItem[] | null; srs?: Record<string, SrsCard> | null }) {
  const t = useTranslations("learn");
  const tt = useTranslations("trainer");
  const [mode, setMode] = useState<"list" | "train">("list");
  const locale = useLocale();
  const [list, setList] = useState<ArchiveItem[]>(items ?? []);
  const [filter, setFilter] = useState("all");
  const [q, setQ] = useState("");

  useEffect(() => {
    if (!items) setList(loadProgress().archive);
  }, [items]);

  const vocab = useMemo(() => collectVocab(list).map((v) => ({ ...v, tr: translateVocab(v.de, locale, v.tr) })), [list, locale]);
  const needle = q.trim().toLowerCase();
  const shown = vocab.filter((v) => (filter === "all" || v.group === filter) && (!needle || v.de.toLowerCase().includes(needle) || v.tr.toLowerCase().includes(needle)));
  const groups = VOCAB_GROUPS.filter((g) => vocab.some((v) => v.group === g));
  const sources = useMemo(
    () => [
      { id: "mine", label: tt("mine"), words: vocab },
      ...LEVELS.map((l) => ({
        id: l,
        label: tt("level", { level: l }),
        words: ((VOCAB as Record<string, string[][]>)[l] ?? []).map(([de, es, en]) => ({ de, tr: locale === "es" ? es : en, group: l })),
      })),
    ],
    [vocab, locale, tt],
  );

  const tabs = (
    <div className="mb-6 inline-flex rounded-full border border-ink/10 bg-paper p-1" role="tablist">
      {(["list", "train"] as const).map((m) => (
        <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => setMode(m)} data-vmode={m}
          className={`rounded-full px-5 py-1.5 font-display font-bold ${mode === m ? "bg-ink text-cream" : ""}`}>
          {tt(m === "list" ? "tabList" : "tabTrain")}
        </button>
      ))}
    </div>
  );

  if (mode === "train")
    return (
      <div>
        {tabs}
        <VocabTrainer sources={sources} initial={srs} online={!!items} />
      </div>
    );

  return (
    <div>
    {tabs}
    <div data-vocab>
      <div className="flex flex-wrap items-center gap-2">
        {["all", ...groups].map((g) => (
          <button key={g} onClick={() => setFilter(g)} className={`rounded-full border border-ink/10 px-4 py-1 font-display font-bold ${filter === g ? "bg-ink text-cream" : "bg-paper"}`}>
            {g === "all" ? t("allLevels") : t.has(`vocabGroups.${g}`) ? t(`vocabGroups.${g}`) : g}
          </button>
        ))}
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder={t("vocabSearch")} className="ml-auto w-full rounded-full border border-ink/10 bg-paper px-4 py-1.5 sm:w-64" />
      </div>
      {vocab.length === 0 ? (
        <p className="card mt-6 p-8 text-lg">{t("vocabEmpty")}</p>
      ) : (
        VOCAB_GROUPS.map((g) => {
          const words = shown.filter((v) => v.group === g);
          if (!words.length) return null;
          return (
            <section key={g} className="mt-8">
              <h2 className="flex items-baseline gap-3 font-display text-2xl font-semibold">
                {t.has(`vocabGroups.${g}`) ? t(`vocabGroups.${g}`) : g}
                <span className="text-sm font-bold text-ink-soft">{t("vocabCount", { n: words.length })}</span>
              </h2>
              <ul className="mt-3 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
                {words.map((v) => (
                  <li key={v.de} className={`flex items-baseline justify-between gap-3 rounded-2xl px-4 py-3 ${COLORS[g]}`}>
                    <span className="font-display text-lg font-semibold">{v.de}</span>
                    <span className="text-right text-sm text-ink-soft">{v.tr}</span>
                  </li>
                ))}
              </ul>
            </section>
          );
        })
      )}
    </div>
    </div>
  );
}
