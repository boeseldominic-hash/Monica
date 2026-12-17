import type { Level } from "@/content/grammar";

export const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Zusatzmodule: Fachsprache (Medizin, Technik, Recht) und Goethe-Training pro Niveau. */
export const MODULE_TRACKS = ["MED", "TECH", "JUR"] as const;
export const GOETHE_TRACKS = ["G-A1", "G-A2", "G-B1", "G-B2", "G-C1", "G-C2"] as const;
export type ModuleTrack = (typeof MODULE_TRACKS)[number];
export type GoetheTrack = (typeof GOETHE_TRACKS)[number];
/** Ein Übungsbereich: ein Niveau der Lernplattform oder ein Zusatzmodul. */
export type Track = Level | ModuleTrack | GoetheTrack;
export const TRACKS: Track[] = [...LEVELS, ...MODULE_TRACKS, ...GOETHE_TRACKS];
/** Welches Abo ein Bereich braucht: Plattform oder ein Zusatzmodul. */
export function moduleOf(t: Track): "portal" | "med" | "tech" | "jur" | "goethe" {
  if (t === "MED") return "med";
  if (t === "TECH") return "tech";
  if (t === "JUR") return "jur";
  if (t.startsWith("G-")) return "goethe";
  return "portal";
}
export const isLevel = (t: string): t is Level => (LEVELS as string[]).includes(t);

/**
 * Eine Übung. Drei Arten:
 * - choice: Lücke "___" im Satz, eine von 3–4 Optionen ist richtig
 * - gap:    Lücke "___" im Satz, Antwort wird getippt
 * - order:  Wörter in die richtige Reihenfolge bringen
 * - match:  deutsche Wörter (options) den Übersetzungen (right) zuordnen;
 *           Antwort = deutsche Wörter in der Reihenfolge von right, mit " / " getrennt
 * - reading: Frage zu einem kurzen Text (passage), a/b/c/d wie bei choice
 */
export type ExerciseKind = "choice" | "gap" | "order" | "match" | "reading";
export type ExerciseContent = {
  kind: ExerciseKind;
  topic: string;
  instruction: string;
  sentence: string;
  hint: string;
  options: string[];
  answer: string;
  alternatives: string[];
  explanation: string;
  translation: string;
  right?: string[];
  /** listen: Hörtext, wird vorgelesen und erst nach der Antwort gezeigt */
  passage?: { id: string; title: string; text: string; listen?: boolean };
};
export type Exercise = ExerciseContent & { id: string; level: Track };

export const ROUND_SIZE = 6;
export const MATCH_SEP = " / ";

/** Punkte für eine richtige Antwort: höhere Niveaus geben mehr. */
export function pointsFor(level: Track) {
  if (isLevel(level)) return 10 + LEVELS.indexOf(level) * 2;
  if (level.startsWith("G-")) return 12 + LEVELS.indexOf(level.slice(2) as Level) * 2;
  return 16;
}
export const PERFECT_BONUS = 10;

function norm(s: string) {
  return s
    .normalize("NFC")
    .replace(/[.,!?;:¿¡"„“”']/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();
}

/** Prüft eine Antwort. Groß-/Kleinschreibung und Satzzeichen zählen nicht, Umlaute schon. */
export function isCorrect(ex: Pick<ExerciseContent, "answer" | "alternatives">, given: string) {
  const g = norm(given);
  return [ex.answer, ...ex.alternatives].some((a) => norm(a) === g);
}
