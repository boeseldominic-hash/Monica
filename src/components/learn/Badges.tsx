"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { MillyArt } from "@/components/PixelSchnauzer";
import { badgeStatus, type BadgeCtx } from "@/lib/exercises/badges";
import { loadProgress } from "@/lib/exercises/local";
import { KNOWN_BOX, loadSrs } from "@/lib/exercises/srs";
import { activityDays, streakInfo } from "@/lib/exercises/streak";
import { localStamps } from "./StreakCard";

/** Abzeichen aus diesem Browser (Vorschau ohne Konto). */
function localCtx(): BadgeCtx {
  const p = loadProgress();
  const kinds: Record<string, number> = {};
  for (const a of p.archive) {
    const k = a.ex.passage?.listen ? "listening" : a.ex.kind;
    kinds[k] = (kinds[k] ?? 0) + 1;
  }
  return {
    answered: p.answered,
    points: p.points,
    best: streakInfo(activityDays(localStamps())).best,
    known: Object.values(loadSrs().cards).filter((c) => c.box >= KNOWN_BOX).length,
    kinds,
  };
}

/** Abzeichen mit Milly: gesammelte in Farbe, offene grau mit Fortschritt. */
export function Badges({ ctx }: { ctx: BadgeCtx | null }) {
  const t = useTranslations("badges");
  const [c, setC] = useState<BadgeCtx>(ctx ?? { answered: 0, points: 0, best: 0, known: 0, kinds: {} });
  useEffect(() => {
    if (!ctx) setC(localCtx());
  }, [ctx]);

  const list = badgeStatus(c);
  const done = list.filter((b) => b.done).length;
  return (
    <section id="abzeichen" className="card scroll-mt-24 bg-paper p-6" data-badges>
      <h2 className="font-display text-2xl font-bold">{t("title")}</h2>
      <p className="mt-1 text-sm text-ink-soft" data-badges-count>{t("text", { done, total: list.length })}</p>
      <ul className="mt-6 grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-4">
        {list.map((b) => (
          <li key={b.id} data-badge={b.id} data-need={b.need} data-tone={b.tone} className={`flex flex-col items-center rounded-3xl p-4 text-center ${b.done ? b.tone : "bg-cream"}`}>
            <span className={`block w-24 ${b.done ? "" : "opacity-40 grayscale"}`} data-badge-art>
              <MillyArt pose={b.pose} prop={b.prop} mood={b.done ? "happy" : "idle"} />
            </span>
            <span className="mt-2 font-display text-lg font-bold leading-tight">{t(`items.${b.id}.name`)}</span>
            <span className="mt-1 text-xs text-ink-soft">{t(`items.${b.id}.text`)}</span>
            <span className="mt-3 w-full" data-badge-foot>
              {b.done ? (
                <span className="text-xs font-bold uppercase tracking-widest" data-badge-state>{t("done")}</span>
              ) : (
                <>
                  <span className="block h-2 rounded-full bg-paper">
                    <span className="block h-2 rounded-full bg-mint" style={{ width: `${(b.have / b.need) * 100}%` }} data-badge-bar />
                  </span>
                  <span className="mt-1 block text-xs tabular-nums text-ink-soft" data-badge-state>{b.have} / {b.need}</span>
                </>
              )}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}
