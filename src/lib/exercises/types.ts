import { z } from "zod/v4";
import type { Level } from "@/content/grammar";

export const LEVELS: Level[] = ["A1", "A2", "B1", "B2", "C1", "C2"];

/**
 * Eine Übung. Drei Arten:
 * - choice: Lücke "___" im Satz, eine von 3–4 Optionen ist richtig
 * - gap:    Lücke "___" im Satz, Antwort wird getippt
 * - order:  Wörter in die richtige Reihenfolge bringen
 */
export const ExerciseSchema = z.object({
  kind: z.enum(["choice", "gap", "order"]),
  topic: z.string().describe("Kurzer Themenname auf Deutsch, z. B. 'Dativ' oder 'Perfekt mit sein'"),
  instruction: z.string().describe("Arbeitsanweisung in der Sprache des Lernenden"),
  sentence: z.string().describe("Deutscher Satz mit genau einer Lücke ___ (choice, gap); bei order leer"),
  hint: z.string().describe("Kleine Hilfe in Klammern, z. B. Grundform des Verbs; darf leer sein"),
  options: z.array(z.string()).describe("choice: 3–4 Optionen; order: die Wörter in gemischter Reihenfolge; gap: leer"),
  answer: z.string().describe("choice: richtige Option wörtlich; gap: richtiges Wort; order: ganzer richtiger Satz"),
  alternatives: z.array(z.string()).describe("Weitere richtige Antworten (z. B. andere Wortstellung); darf leer sein"),
  explanation: z.string().describe("1–2 kurze Sätze Erklärung in der Sprache des Lernenden"),
  translation: z.string().describe("Übersetzung des vollständigen Satzes in die Sprache des Lernenden"),
});

export const RoundSchema = z.object({ exercises: z.array(ExerciseSchema) });

export type ExerciseContent = z.infer<typeof ExerciseSchema>;
export type Exercise = ExerciseContent & { id: string; level: Level };

export const ROUND_SIZE = 6;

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

/** Fingerabdruck einer Übung, damit sie sich nie wiederholt. */
export function fingerprintSource(level: Level, ex: ExerciseContent) {
  return `${level}|${ex.kind}|${norm(ex.sentence)}|${norm(ex.answer)}`;
}
