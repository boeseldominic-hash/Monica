"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { PLACEMENT, PLACEMENT_LEVELS, PASS, PER_LEVEL, type Level, type PlacementQ } from "@/content/placement";
import { bookHref } from "@/config/site";

export const PLACEMENT_KEY = "dcm-placement-v1";
type Score = { level: Level; correct: number; total: number };
export type PlacementResult = { level: Level; start: boolean; scores: Score[]; at: string };
type Shown = PlacementQ & { shuffled: string[] };

const shuffle = <T,>(a: T[]) => {
  const arr = [...a];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
};
const block = (level: Level): Shown[] =>
  shuffle(PLACEMENT.filter((q) => q.level === level)).slice(0, PER_LEVEL).map((q) => ({ ...q, shuffled: shuffle([...q.options]) }));

/** Ergebnis aus den Blöcken: höchstes bestandenes Niveau, sonst Start bei A1. */
export function placementLevel(scores: Score[]): { level: Level; start: boolean } {
  const passed = scores.filter((s) => s.correct >= PASS);
  return passed.length ? { level: passed[passed.length - 1].level, start: false } : { level: "A1", start: true };
}

const LEVEL_TILES = ["bg-mint-soft", "bg-sky-soft", "bg-coral-soft", "bg-sun-soft", "bg-mint-soft", "bg-sky-soft"];

/** Adaptiver Einstufungstest: A1 aufwärts, je Niveau 4 Fragen, ab 3 richtigen eine Stufe höher. */
export function PlacementTest({ levelInfo }: { levelInfo: { code: string; name: string; text: string }[] }) {
  const t = useTranslations("placement");
  const locale = useLocale();
  const [phase, setPhase] = useState<"intro" | "test" | "result">("intro");
  const [stage, setStage] = useState(0);
  const [qs, setQs] = useState<Shown[]>([]);
  const [k, setK] = useState(0);
  const [right, setRight] = useState(0);
  const [scores, setScores] = useState<Score[]>([]);
  const [result, setResult] = useState<PlacementResult | null>(null);
  const [last, setLast] = useState<PlacementResult | null>(null);
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    try {
      const r = JSON.parse(localStorage.getItem(PLACEMENT_KEY) || "null");
      if (r?.level) setLast(r);
    } catch {}
  }, []);

  const finish = (all: Score[]) => {
    const r: PlacementResult = { ...placementLevel(all), scores: all, at: new Date().toISOString() };
    setResult(r);
    setPhase("result");
    try {
      localStorage.setItem(PLACEMENT_KEY, JSON.stringify(r));
    } catch {}
    // Angemeldet: Niveau im Profil speichern (ohne Konto passiert nichts)
    fetch("/api/einstufung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ level: r.level }) })
      .then((res) => res.json())
      .then((d) => setSaved(Boolean(d?.ok)))
      .catch(() => {});
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const begin = () => {
    setStage(0);
    setQs(block("A1"));
    setK(0);
    setRight(0);
    setScores([]);
    setSaved(false);
    setPhase("test");
  };

  const answer = (choice: string | null) => {
    const q = qs[k];
    const ok = choice !== null && choice === q.options[0];
    const r = right + (ok ? 1 : 0);
    if (k + 1 < qs.length) {
      setRight(r);
      setK(k + 1);
      return;
    }
    const all = [...scores, { level: PLACEMENT_LEVELS[stage], correct: r, total: qs.length }];
    setScores(all);
    if (r >= PASS && stage + 1 < PLACEMENT_LEVELS.length) {
      const next = stage + 1;
      setStage(next);
      setQs(block(PLACEMENT_LEVELS[next]));
      setK(0);
      setRight(0);
    } else finish(all);
  };

  if (phase === "intro")
    return (
      <div className="card grid gap-8 bg-paper p-6 sm:p-10 md:grid-cols-[1fr_200px] md:items-center" data-placement="intro">
        <div>
          <ul className="grid gap-3">
            {(t.raw("rules") as string[]).map((r, i) => (
              <li key={r} className="flex gap-3">
                <span className={`grid h-8 w-8 shrink-0 place-items-center rounded-full font-display font-bold ${["bg-sun", "bg-mint-soft", "bg-sky-soft"][i % 3]}`}>{i + 1}</span>
                <span className="pt-1 text-lg">{r}</span>
              </li>
            ))}
          </ul>
          <div className="mt-8 flex flex-wrap gap-3">
            <button type="button" data-placement-start className="btn btn-primary text-lg" onClick={begin}>
              {t("start")} →
            </button>
            <button type="button" data-placement-beginner className="btn btn-light" onClick={() => finish([])}>
              {t("beginner")}
            </button>
          </div>
          {last && <p className="mt-5 text-sm font-semibold text-ink-soft">{t("last", { level: last.level })}</p>}
        </div>
        <div className="hidden justify-center md:flex">
          <PixelSchnauzer size={180} pose="sit" prop="glasses" />
        </div>
      </div>
    );

  if (phase === "test") {
    const q = qs[k];
    const [before, after = ""] = q.q.split("___");
    const n = scores.reduce((s, x) => s + x.total, 0) + k + 1;
    return (
      <div className="card bg-paper p-6 sm:p-10" data-placement="test" data-level={PLACEMENT_LEVELS[stage]}>
        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm font-bold text-ink-soft">
            {t("question", { n })} · {t("level", { level: PLACEMENT_LEVELS[stage] })}
          </p>
          <div className="flex gap-1.5" aria-hidden>
            {PLACEMENT_LEVELS.map((l, i) => (
              <span key={l} className={`rounded-full px-2 py-0.5 font-display text-xs font-bold ${i < stage ? "bg-mint" : i === stage ? "bg-sun" : "bg-cream text-ink-soft"}`}>
                {l}
              </span>
            ))}
          </div>
        </div>
        <div className="mt-2 flex gap-1" aria-hidden>
          {qs.map((_, i) => (
            <span key={i} className={`h-1.5 flex-1 rounded-full ${i < k ? "bg-ink" : i === k ? "bg-sun" : "bg-cream"}`} />
          ))}
        </div>
        <p className="mt-6 text-sm text-ink-soft">{t("help")}</p>
        <p className="mt-3 font-display text-2xl font-bold leading-relaxed sm:text-3xl" data-q={q.id}>
          {before}
          {q.q.includes("___") && <span className="mx-1 inline-block min-w-20 border-b-4 border-dashed border-coral px-1 text-center text-coral">?</span>}
          {after}
        </p>
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {q.shuffled.map((o) => (
            <button key={o} type="button" data-opt={o === q.options[0] ? "ok" : "no"} onClick={() => answer(o)} className="btn btn-light justify-start !rounded-2xl text-left text-lg">
              {o}
            </button>
          ))}
        </div>
        <button type="button" data-dont-know onClick={() => answer(null)} className="mt-5 font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">
          {t("dontKnow")}
        </button>
      </div>
    );
  }

  const r = result!;
  const idx = PLACEMENT_LEVELS.indexOf(r.level);
  const info = levelInfo[idx];
  const live = idx <= 2;
  return (
    <div className="grid gap-5" data-placement="result" data-result={r.level}>
      <div className={`card grid gap-6 p-6 sm:p-10 md:grid-cols-[auto_1fr_180px] md:items-center ${LEVEL_TILES[idx]}`}>
        <span className="grid h-28 w-28 place-items-center rounded-3xl bg-paper font-display text-5xl font-bold">{r.level}</span>
        <div>
          <p className="text-sm font-bold text-ink-soft">{t("resultKicker")}</p>
          <h2 className="mt-1 font-display text-4xl font-semibold">{r.start ? t("resultStart") : t("resultTitle", { level: `${r.level} · ${info.name}` })}</h2>
          <p className="mt-3 text-lg text-ink-soft">{r.start ? t("resultStartText") : info.text}</p>
          {saved && <p className="mt-3 text-sm font-semibold">✓ {t("saved")}</p>}
        </div>
        <div className="hidden justify-center md:flex">
          <PixelSchnauzer size={160} mood="happy" pose="beg" />
        </div>
      </div>

      <div className="grid gap-5 md:grid-cols-2">
        <div className="card bg-paper p-6">
          <h3 className="font-display text-2xl font-semibold">{live ? t("liveTitle") : t("selfTitle")}</h3>
          <p className="mt-2 text-ink-soft">{live ? t("liveText") : t("selfText")}</p>
          <div className="mt-5 flex flex-wrap gap-3">
            {live ? (
              <a href={bookHref(locale, "trial")} className="btn btn-primary" data-cta="trial">
                {t("liveCta")} →
              </a>
            ) : (
              <Link href={`/lernen/ueben/${r.level.toLowerCase()}`} className="btn btn-primary" data-cta="practice">
                {t("practiceCta", { level: r.level })} →
              </Link>
            )}
            {live ? (
              <Link href={`/lernen/ueben/${r.level.toLowerCase()}`} className="btn btn-light" data-cta="practice">
                {t("practiceCta", { level: r.level })}
              </Link>
            ) : (
              <a href={bookHref(locale, "native")} className="btn btn-light" data-cta="native">
                {t("nativeCta")}
              </a>
            )}
          </div>
        </div>
        <div className="card bg-paper p-6">
          <h3 className="font-display text-2xl font-semibold">{t("detail")}</h3>
          {r.scores.length ? (
            <ul className="mt-3 grid gap-2">
              {r.scores.map((s) => (
                <li key={s.level} className="flex items-center gap-3">
                  <span className="w-10 font-display font-bold">{s.level}</span>
                  <span className="flex flex-1 gap-1" aria-hidden>
                    {Array.from({ length: s.total }, (_, i) => (
                      <span key={i} className={`h-2.5 flex-1 rounded-full ${i < s.correct ? (s.correct >= PASS ? "bg-mint" : "bg-coral") : "bg-cream"}`} />
                    ))}
                  </span>
                  <span className="w-32 text-right text-sm text-ink-soft">{t("detailRow", { correct: s.correct, total: s.total })}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-3 text-ink-soft">–</p>
          )}
          <button type="button" data-again onClick={begin} className="mt-5 font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">
            {t("again")}
          </button>
        </div>
      </div>
      <p className="text-center text-sm text-ink-soft">{t("disclaimer")}</p>
    </div>
  );
}
