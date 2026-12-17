"use client";

import { useState } from "react";
import { Link } from "@/i18n/navigation";

export type BrowserTopic = { slug: string; level: string; cat: string; title: string; summary: string };

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const LEVEL_BG: Record<string, string> = { A1: "bg-mint-soft", A2: "bg-mint", B1: "bg-sky-soft", B2: "bg-sky", C1: "bg-sun-soft", C2: "bg-sun" };

/**
 * Themenliste mit Filtern nach Niveau und Thema.
 * Die data-Attribute nutzt auch die statische Vorschau (scripts/export-preview.py).
 */
export function GrammarBrowser({
  topics,
  cats,
  labels,
}: {
  topics: BrowserTopic[];
  cats: { key: string; label: string }[];
  labels: { level: string; topic: string; all: string; count: string; empty: string };
}) {
  const [level, setLevel] = useState("all");
  const [cat, setCat] = useState("all");
  const shown = topics.filter((g) => (level === "all" || g.level === level) && (cat === "all" || g.cat === cat));
  const chip = (active: boolean) =>
    `rounded-full border border-ink/10 px-3.5 py-1 text-sm font-semibold transition-colors ${active ? "bg-ink text-cream" : "bg-paper hover:bg-sun-soft"}`;

  return (
    <div data-grammar-browser>
      <div className="card mt-10 grid gap-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 w-16 font-display font-bold">{labels.level}</span>
          {["all", ...LEVELS].map((lv) => (
            <button key={lv} type="button" data-filter-level={lv} aria-pressed={level === lv} onClick={() => setLevel(lv)} className={chip(level === lv)}>
              {lv === "all" ? labels.all : lv}
            </button>
          ))}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <span className="mr-1 w-16 font-display font-bold">{labels.topic}</span>
          {[{ key: "all", label: labels.all }, ...cats].map((c) => (
            <button key={c.key} type="button" data-filter-cat={c.key} aria-pressed={cat === c.key} onClick={() => setCat(c.key)} className={chip(cat === c.key)}>
              {c.label}
            </button>
          ))}
        </div>
        <p className="font-pixel text-sm text-ink-soft" data-count-template={labels.count} data-count>
          {labels.count.replace("{n}", String(shown.length))}
        </p>
      </div>

      {LEVELS.map((lv) => {
        const list = topics.filter((g) => g.level === lv);
        const visible = list.filter((g) => shown.includes(g));
        if (!list.length) return null;
        return (
          <section key={lv} data-level-section={lv} className="mt-12" hidden={!visible.length}>
            <h2 className="flex items-center gap-3 font-display text-2xl font-semibold">
              <span className={`grid h-11 w-11 place-items-center rounded-xl border border-ink/10 font-display text-lg font-bold ${LEVEL_BG[lv]}`}>{lv}</span>
            </h2>
            <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((g) => (
                <Link
                  key={g.slug}
                  href={`/grammatik/${g.slug}`}
                  data-topic-level={g.level}
                  data-topic-cat={g.cat}
                  hidden={!shown.includes(g)}
                  className="card group block h-full p-6 transition-transform hover:-translate-y-1 hover:rotate-[-0.5deg]"
                >
                  <span className="text-xs font-semibold tracking-wide text-ink-soft uppercase">{cats.find((c) => c.key === g.cat)?.label}</span>
                  <h3 className="mt-1 font-display text-xl font-bold group-hover:text-coral">{g.title}</h3>
                  <p className="mt-2 text-ink-soft">{g.summary}</p>
                  <span className="mt-4 inline-block font-pixel text-sm">→</span>
                </Link>
              ))}
            </div>
          </section>
        );
      })}
      <p data-empty hidden={shown.length > 0} className="mt-12 text-center text-lg text-ink-soft">{labels.empty}</p>
    </div>
  );
}
