"use client";

import { useEffect, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { loadProgress } from "@/lib/exercises/local";
import { loadSrs } from "@/lib/exercises/srs";
import { activityDays, streakInfo, type StreakInfo } from "@/lib/exercises/streak";

/** Lerntage aus diesem Browser (Vorschau ohne Konto). */
export function localStamps() {
  return [...loadProgress().archive.map((a) => a.at), ...loadSrs().days];
}

/** Lernserie mit Milly: Tage am Stück, die letzte Woche und ein Anstoß für heute. */
export function StreakCard({ stamps, showBadgesLink = true }: { stamps: string[] | null; showBadgesLink?: boolean }) {
  const t = useTranslations("streak");
  const locale = useLocale();
  // erst im Browser rechnen: Lerntage hängen von der Ortszeit des Schülers ab
  const [s, setS] = useState<StreakInfo>(() => streakInfo(new Set()));
  useEffect(() => {
    setS(streakInfo(activityDays(stamps ?? localStamps())));
  }, [stamps]);

  const msg = s.today ? t("today") : s.current ? t("keep") : t("start");
  return (
    <section className="card flex flex-col items-center gap-6 bg-coral-soft p-6 sm:flex-row" data-streak>
      <div data-streak-dog>
        <PixelSchnauzer size={110} pose={s.today ? "beg" : "sit"} mood={s.today ? "happy" : "idle"} />
      </div>
      <div className="flex-1 text-center sm:text-left">
        <p className="text-xs font-bold uppercase tracking-widest text-ink-soft">{t("title")}</p>
        <p className="font-display text-4xl font-bold tabular-nums" data-streak-n>{t("days", { n: s.current })}</p>
        <p className="mt-1" data-streak-msg>{msg}</p>
        <div className="mt-4 flex justify-center gap-2 sm:justify-start">
          {s.week.map((d) => (
            <span key={d.day} className="flex flex-col items-center gap-1 text-xs font-bold text-ink-soft">
              <span data-streak-dot={d.day} className={`flex size-8 items-center justify-center rounded-full border-2 border-ink/20 ${d.active ? "border-ink bg-sun" : "bg-paper"}`}>
                {d.active ? "✓" : ""}
              </span>
              {new Date(`${d.day}T12:00:00`).toLocaleDateString(locale, { weekday: "narrow" })}
            </span>
          ))}
        </div>
      </div>
      <div className="flex flex-col items-center gap-3 sm:items-end">
        <span className="rounded-full bg-paper px-4 py-1 text-sm font-bold" data-streak-best>{t("best", { n: s.best })}</span>
        {showBadgesLink && (
          <Link href="/lernen/statistik#abzeichen" className="btn btn-light !px-4 !py-2 text-sm">{t("badges")} →</Link>
        )}
      </div>
    </section>
  );
}
