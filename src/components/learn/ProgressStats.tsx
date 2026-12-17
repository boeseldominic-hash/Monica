"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { loadProgress } from "@/lib/exercises/local";
import { computeStats, type LearnStats, type StatEntry } from "@/lib/exercises/stats";
import { activityDays, streakInfo } from "@/lib/exercises/streak";
import { localStamps } from "./StreakCard";

/** Serie zählt Übungen und Vokabel-Wiederholungen. */
const withStreak = (s: LearnStats, stamps: string[]): LearnStats => ({ ...s, streak: streakInfo(activityDays(stamps)).current });

const pct = (x: number | null) => (x === null ? "–" : `${Math.round(x * 100)} %`);

/** Mein Fortschritt: Punkte, Serie, Aktivität, Niveaus und Übungsarten. */
export function ProgressStats({ entries, totals, extraDays = [] }: { entries: StatEntry[] | null; totals: { points: number; answered: number; correct: number } | null; extraDays?: string[] }) {
  const t = useTranslations("stats");
  const locale = useLocale();
  const [s, setS] = useState<LearnStats | null>(entries ? withStreak(computeStats(entries, totals ?? undefined), [...entries.map((e) => e.at), ...extraDays]) : null);

  useEffect(() => {
    if (entries) return;
    // Vorschau ohne Konto: Fortschritt aus diesem Browser
    const p = loadProgress();
    const list: StatEntry[] = p.archive.map((a) => ({
      level: a.ex.level,
      kind: a.ex.passage?.listen ? "listening" : a.ex.kind,
      correct: a.correct,
      points: a.points,
      at: a.at,
    }));
    setS(withStreak(computeStats(list, { points: p.points, answered: p.answered, correct: p.correct }), localStamps()));
  }, [entries]);

  if (!s) return <div data-progress />;
  if (!s.answered)
    return (
      <div className="card flex flex-col items-center gap-6 bg-paper p-8 text-center sm:flex-row sm:text-left" data-stats-empty>
        <PixelSchnauzer size={130} mood="idle" pose="sit" prop="cap" />
        <div>
          <p className="text-lg font-semibold">{t("empty")}</p>
          <Link href="/lernen" className="btn btn-primary mt-5">{t("start")}</Link>
        </div>
      </div>
    );

  const max = Math.max(1, ...s.days.map((d) => d.count));
  const dayLabel = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(locale, { day: "numeric" });
  const dayFull = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(locale, { weekday: "short", day: "numeric", month: "short" });
  const tiles = [
    { label: t("tiles.points"), value: String(s.points), tone: "bg-sun-soft" },
    { label: t("tiles.answered"), value: String(s.answered), tone: "bg-sky-soft" },
    { label: t("tiles.accuracy"), value: pct(s.accuracy), tone: "bg-mint-soft" },
    { label: t("tiles.streak"), value: t("tiles.days", { n: s.streak }), tone: "bg-coral-soft" },
  ];

  return (
    <div className="grid gap-8" data-stats-root>
      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        {tiles.map((x) => (
          <div key={x.label} className={`card p-5 ${x.tone}`}>
            <p className="text-xs font-bold uppercase tracking-widest text-ink-soft">{x.label}</p>
            <p className="mt-1 font-display text-3xl font-bold tabular-nums">{x.value}</p>
          </div>
        ))}
      </div>

      <section className="card bg-paper p-6">
        <h2 className="font-display text-2xl font-bold">{t("activity.title")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("activity.note", { n: s.daysActive30 })}</p>
        <div className="mt-6 flex h-40 items-end gap-1.5 border-b-2 border-ink/30 sm:gap-2">
          {s.days.map((d) => (
            <div key={d.day} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end" title={`${dayFull(d.day)}: ${d.count}`}>
              <span className="mb-1 text-xs font-bold tabular-nums">{d.count || ""}</span>
              <div className="w-full max-w-10 rounded-t-[4px] bg-sky group-hover:brightness-90" style={{ height: `${(d.count / max) * 100}%`, minHeight: d.count ? 2 : 0 }} />
            </div>
          ))}
        </div>
        <div className="mt-2 flex gap-1.5 sm:gap-2">
          {s.days.map((d) => (
            <span key={d.day} className="min-w-0 flex-1 text-center text-xs text-ink-soft">{dayLabel(d.day)}</span>
          ))}
        </div>
      </section>

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <section className="card bg-paper p-6">
          <h2 className="font-display text-2xl font-bold">{t("levels.title")}</h2>
          <ul className="mt-5 grid gap-3">
            {s.levels.map((x) => (
              <li key={x.level} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 text-sm" title={`${x.level}: ${x.answered} · ${pct(x.accuracy)}`}>
                <span className="font-bold">{x.level}</span>
                <span className="h-3 rounded-full bg-cream">
                  <span className="block h-3 rounded-full bg-mint" style={{ width: `${x.accuracy * 100}%` }} />
                </span>
                <span className="tabular-nums text-ink-soft">{pct(x.accuracy)} · {x.answered}</span>
              </li>
            ))}
          </ul>
          <p className="mt-4 text-xs text-ink-soft">{t("levels.note")}</p>
        </section>

        <section className="card bg-paper p-6">
          <h2 className="font-display text-2xl font-bold">{t("kinds.title")}</h2>
          <ul className="mt-5 grid gap-3">
            {s.kinds.map((x) => (
              <li key={x.kind} className="grid grid-cols-[6.5rem_1fr_auto] items-center gap-3 text-sm" title={`${t(`kinds.${x.kind}`)}: ${x.answered} · ${pct(x.accuracy)}`}>
                <span className="truncate font-bold">{t(`kinds.${x.kind}`)}</span>
                <span className="h-3 rounded-full bg-cream">
                  <span className={`block h-3 rounded-full ${x.kind === s.weakest ? "bg-coral" : "bg-mint"}`} style={{ width: `${x.accuracy * 100}%` }} />
                </span>
                <span className="tabular-nums text-ink-soft">{pct(x.accuracy)} · {x.answered}</span>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="card flex flex-col items-center gap-5 bg-sun-soft p-6 sm:flex-row" data-stats-tip>
        <PixelSchnauzer size={110} pose="sit" mood={s.weakest ? "idle" : "happy"} />
        <div>
          <p className="font-display text-xl font-bold">{t("tip.title")}</p>
          <p className="mt-1">{s.weakest ? t(`tip.${s.weakest}`) : t("tip.good")}</p>
          <div className="mt-4 flex flex-wrap gap-3">
            <Link href="/lernen" className="btn btn-primary">{t("start")}</Link>
            {s.weakest && s.weakest !== "listening" && s.weakest !== "reading" && s.weakest !== "match" && s.weakest !== "dictation" && (
              <Link href="/grammatik" className="btn btn-light">{t("grammar")}</Link>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
