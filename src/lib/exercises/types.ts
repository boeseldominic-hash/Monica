import type { Level } from "@/content/grammar";

export const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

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
  passage?: { id: string; title: string; text: string };
};
export type Exercise = ExerciseContent & { id: string; level: Level };

export const ROUND_SIZE = 6;
export const MATCH_SEP = " / ";

/** Punkte für eine richtige Antwort: höhere Niveaus geben mehr. */
export function pointsFor(level: Level) {
  return 10 + LEVELS.indexOf(level) * 2;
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
