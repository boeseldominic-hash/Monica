"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { loadProgress, resetProgress } from "@/lib/exercises/local";
import { LEVELS } from "@/lib/exercises/types";

type Stats = { points: number; answered: number; correct: number };
const COLORS = ["bg-mint-soft", "bg-sun-soft", "bg-sky-soft", "bg-coral-soft", "bg-lilac/40", "bg-paper"];

/** Startseite der Lernplattform: Punkte, Niveauwahl, Archiv. */
export function LearnDashboard({ stats, preview, streak }: { stats: Stats | null; preview: boolean; streak?: ReactNode }) {
  const t = useTranslations("learn");
  const h = useTranslations("learnHub");
  const [s, setS] = useState<Stats>(stats ?? { points: 0, answered: 0, correct: 0 });

  useEffect(() => {
    if (!stats) {
      const p = loadProgress();
      setS({ points: p.points, answered: p.answered, correct: p.correct });
    }
  }, [stats]);

  const [confirm, setConfirm] = useState(false);
  const [busy, setBusy] = useState(false);

  async function reset() {
    setBusy(true);
    if (stats) await fetch("/api/lernen/zuruecksetzen", { method: "POST" }).catch(() => null);
    resetProgress();
    setS({ points: 0, answered: 0, correct: 0 });
    setConfirm(false);
    setBusy(false);
  }

  const accuracy = s.answered ? Math.round((s.correct / s.answered) * 100) : 0;

  return (
    <div className="grid gap-10">
      {preview && (
        <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper/70 px-4 py-3 text-sm text-ink-soft">{t("previewNote")}</p>
      )}
      <div className="card flex flex-col items-center gap-6 bg-ink p-7 text-cream sm:flex-row">
        <PixelSchnauzer size={120} pose="beg" />
        <div className="grid flex-1 grid-cols-3 gap-4 text-center sm:text-left">
          <Stat label={t("points")} value={s.points} big k="points" />
          <Stat label={t("answered")} value={s.answered} k="answered" />
          <Stat label={t("accuracy")} value={`${accuracy}%`} k="accuracy" />
        </div>
      </div>

      <div data-reset-box className="-mt-6 flex flex-wrap items-center justify-end gap-3 text-sm">
        {confirm ? (
          <>
            <span className="font-semibold">{t("resetConfirm")}</span>
            <button type="button" data-reset-yes disabled={busy} onClick={reset} className="btn btn-primary !px-4 !py-2 text-sm">
              {t("resetYes")}
            </button>
            <button type="button" data-reset-no onClick={() => setConfirm(false)} className="btn btn-light !px-4 !py-2 text-sm">
              {t("resetNo")}
            </button>
          </>
        ) : (
          <button type="button" data-reset-ask onClick={() => setConfirm(true)} className="font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">
            {t("resetScore")}
          </button>
        )}
      </div>

      {streak}

      <section>
        <h2 className="font-display text-3xl font-bold">{t("chooseLevel")}</h2>
        <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {LEVELS.map((l, i) => (
            <Link
              key={l}
              href={`/lernen/ueben/${l.toLowerCase()}`}
              className={`card group flex items-center gap-4 p-5 transition-transform hover:-translate-y-1 ${COLORS[i]}`}
            >
              <span className="flex size-16 shrink-0 items-center justify-center rounded-2xl border border-ink/10 bg-paper font-display text-2xl font-bold">
                {l}
              </span>
              <span className="flex-1">
                <span className="block font-display text-xl font-bold">{t(`levelNames.${l}`)}</span>
                <span className="text-sm font-semibold text-ink-soft group-hover:text-ink">{t("start")} →</span>
              </span>
            </Link>
          ))}
        </div>
      </section>

      <div className="grid gap-5 md:grid-cols-3">
        <HubCard href="/grammatik" title={h("grammarTitle")} text={h("grammarText")} color="bg-sky-soft" />
        <HubCard href="/lernen/module" title={h("modulesTitle")} text={h("modulesText")} color="bg-coral-soft" />
        <HubCard href="/lernen/archiv" title={t("archive")} text={t("archiveText")} color="bg-paper" />
      </div>
    </div>
  );
}

function HubCard({ href, title, text, color }: { href: "/grammatik" | "/lernen/module" | "/lernen/archiv"; title: string; text: string; color: string }) {
  return (
    <Link href={href} className={`card flex items-center justify-between gap-4 p-6 transition-transform hover:-translate-y-1 ${color}`}>
      <span>
        <span className="block font-display text-2xl font-bold">{title}</span>
        <span className="text-ink-soft">{text}</span>
      </span>
      <span className="font-display text-3xl" aria-hidden>→</span>
    </Link>
  );
}

function Stat({ label, value, big = false, k }: { label: string; value: number | string; big?: boolean; k: string }) {
  return (
    <div>
      <p className="text-xs font-bold uppercase tracking-widest text-cream/60">{label}</p>
      <p data-stat={k} className={`font-display font-bold ${big ? "text-5xl text-sun" : "text-3xl"}`}>{value}</p>
    </div>
  );
}
