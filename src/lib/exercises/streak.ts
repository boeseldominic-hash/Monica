import { localDay } from "./srs";

/**
 * Lernserie: Tage am Stück mit mindestens einer gelösten Übung oder Vokabel-Wiederholung.
 * Zeitstempel (ISO) werden in lokale Tage umgerechnet, reine Tage (JJJJ-MM-TT) bleiben, wie sie sind.
 */
export function activityDays(stamps: string[]): Set<string> {
  const out = new Set<string>();
  for (const s of stamps) out.add(s.length === 10 ? s : localDay(new Date(s)));
  return out;
}

export type StreakInfo = { current: number; best: number; today: boolean; week: { day: string; active: boolean }[] };

export function streakInfo(days: Set<string>, now = new Date()): StreakInfo {
  const back = (n: number) => localDay(new Date(now.getFullYear(), now.getMonth(), now.getDate() - n));
  const today = days.has(back(0));
  let current = 0;
  for (let i = today ? 0 : 1; days.has(back(i)); i++) current++;
  // längste Serie über alle Tage
  let best = 0, run = 0, prev: string | null = null;
  for (const d of [...days].sort()) {
    const next = prev ? localDay(new Date(new Date(`${prev}T12:00:00`).getTime() + 86400000)) : null;
    run = next === d ? run + 1 : 1;
    best = Math.max(best, run);
    prev = d;
  }
  const week = Array.from({ length: 7 }, (_, i) => ({ day: back(6 - i), active: days.has(back(6 - i)) }));
  return { current, best: Math.max(best, current), today, week };
}
