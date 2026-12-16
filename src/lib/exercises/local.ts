"use client";

import type { Exercise } from "./types";

/** Fortschritt im Vorschau-Modus (ohne Konto): bleibt nur in diesem Browser. */
export type ArchiveEntry = { ex: Exercise; given: string; correct: boolean; points: number; at: string };
export type LocalProgress = { points: number; answered: number; correct: number; seen: string[]; archive: ArchiveEntry[] };

const KEY = "dcm-progress-v1";
const EMPTY: LocalProgress = { points: 0, answered: 0, correct: 0, seen: [], archive: [] };

export function loadProgress(): LocalProgress {
  if (typeof window === "undefined") return EMPTY;
  try {
    return { ...EMPTY, ...JSON.parse(localStorage.getItem(KEY) ?? "{}") };
  } catch {
    return EMPTY;
  }
}

export function saveRound(entries: ArchiveEntry[]) {
  const p = loadProgress();
  const next: LocalProgress = {
    points: p.points + entries.reduce((s, e) => s + e.points, 0),
    answered: p.answered + entries.length,
    correct: p.correct + entries.filter((e) => e.correct).length,
    seen: [...new Set([...p.seen, ...entries.map((e) => e.ex.id)])],
    archive: [...entries, ...p.archive].slice(0, 300),
  };
  localStorage.setItem(KEY, JSON.stringify(next));
  return next;
}

export function forgetSeen(level: string) {
  const p = loadProgress();
  p.seen = p.seen.filter((id) => !p.archive.some((a) => a.ex.id === id && a.ex.level === level));
  localStorage.setItem(KEY, JSON.stringify(p));
}

/** Setzt Punkte, Statistik, Archiv und gesehene Übungen in diesem Browser zurück. */
export function resetProgress() {
  localStorage.removeItem(KEY);
}
