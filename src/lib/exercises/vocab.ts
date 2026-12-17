import VOCAB from "@/content/pool/vokabeln.json";
import { LEVELS, MATCH_SEP, type Exercise } from "./types";

export type VocabEntry = { de: string; tr: string; group: string; at: string };
/** Gruppen in fester Reihenfolge: A1–C2, danach Fachwortschatz (Medizin, Technik, Recht). */
export const VOCAB_GROUPS = [...LEVELS, "MED", "TECH", "JUR"] as const;

/** Gruppe eines Übungsbereichs: Goethe-Training zählt zu seinem Niveau. */
export const vocabGroup = (level: string) => (level.startsWith("G-") ? level.slice(2) : level);

/**
 * Persönlicher Wortschatz: alle Wörter aus gelösten Zuordnen-Übungen (Antwort = deutsche Wörter in der
 * Reihenfolge von `right`, getrennt mit " / "). Doppelte Wörter erscheinen einmal (das zuletzt gesehene).
 */
export function collectVocab(items: { ex: Exercise; at: string }[]): VocabEntry[] {
  const seen = new Map<string, VocabEntry>();
  for (const { ex, at } of items) {
    if (ex.kind !== "match" || !ex.right) continue;
    const de = ex.answer.split(MATCH_SEP);
    de.forEach((w, i) => {
      const tr = ex.right?.[i];
      if (!w || !tr) return;
      const key = w.trim().toLowerCase();
      if (!seen.has(key)) seen.set(key, { de: w.trim(), tr, group: vocabGroup(ex.level), at });
    });
  }
  const order = (g: string) => (VOCAB_GROUPS as readonly string[]).indexOf(g);
  // Sortierung: Niveau, dann alphabetisch ohne Artikel
  const bare = (s: string) => s.replace(/^(der|die|das)\s+/i, "").toLowerCase();
  return [...seen.values()].sort((a, b) => order(a.group) - order(b.group) || bare(a.de).localeCompare(bare(b.de), "de"));
}

/** Übersetzung eines deutschen Worts in der aktuellen Sprache (Deutsch zeigt Englisch), unabhängig davon,
 * in welcher Sprache die Übung gelöst wurde. */
const DICT = new Map<string, [string, string]>();
for (const list of Object.values(VOCAB as Record<string, string[][]>))
  for (const [de, es, en] of list) if (!DICT.has(de.trim().toLowerCase())) DICT.set(de.trim().toLowerCase(), [es, en]);

export function translateVocab(de: string, locale: string, fallback: string) {
  const hit = DICT.get(de.trim().toLowerCase());
  return hit ? hit[locale === "es" ? 0 : 1] : fallback;
}
