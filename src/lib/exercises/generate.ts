import "server-only";
import Anthropic from "@anthropic-ai/sdk";
import { betaZodOutputFormat } from "@anthropic-ai/sdk/helpers/beta/zod";
import { grammarTopics, type Level } from "@/content/grammar";
import { RoundSchema, ROUND_SIZE, type ExerciseContent } from "./types";

export const MODEL = "claude-opus-5-5";
export const isGeneratorConfigured = Boolean(process.env.ANTHROPIC_API_KEY);

const LANG = { es: "Spanisch (lateinamerikanisch, Du-Form 'tú')", de: "Deutsch", en: "Englisch" } as const;

const LEVEL_GUIDE: Record<Level, string> = {
  A1: "Sehr einfache Alltagssätze (Vorstellung, Familie, Essen, Zahlen, Uhrzeit). Präsens, Artikel, Akkusativ, einfache Fragen.",
  A2: "Alltag, Reisen, Arbeit, Einkaufen. Dativ, Perfekt, Modalverben, Wechselpräpositionen, trennbare Verben.",
  B1: "Meinungen, Erfahrungen, Pläne. Nebensätze (weil, dass, wenn, obwohl), Adjektivendungen, Präteritum, Reflexivverben.",
  B2: "Gesellschaft, Beruf, Medien. Konjunktiv II, Passiv, Relativsätze, Genitiv, zweiteilige Konnektoren, n-Deklination.",
  C1: "Anspruchsvolle Sachtexte und Debatten. Nominalstil, Partizipialattribute, Konjunktiv I in indirekter Rede, Passiv-Ersatzformen, gehobener Wortschatz.",
  C2: "Feine Nuancen wie in Zeitungen und Literatur. Funktionsverbgefüge, Modalpartikeln, Redewendungen, Stilebenen, seltene Konnektoren.",
};

const client = isGeneratorConfigured ? new Anthropic() : null;

/**
 * Erzeugt eine neue Übungsrunde mit Claude. `avoid` enthält die letzten Sätze des Lernenden,
 * damit sich keine Übung wiederholt (zusätzlich verhindert der Fingerabdruck in der DB Duplikate).
 */
export async function generateRound(opts: {
  level: Level;
  locale: "es" | "de" | "en";
  avoid: string[];
  focus?: string;
}): Promise<ExerciseContent[]> {
  if (!client) throw new Error("ANTHROPIC_API_KEY fehlt");
  const topics = grammarTopics.filter((t) => t.level === opts.level).map((t) => t.title.de);

  const system = [
    "Du schreibst Übungen für die Lernplattform \"Deutsch con Monica\". Die Lernenden sprechen meist Spanisch (oft aus Mexiko) und lernen Deutsch.",
    "Regeln:",
    "- Jede Übung prüft genau eine Sache, hat genau eine eindeutige Lösung (plus echte gleichwertige Alternativen in 'alternatives').",
    "- Deutsch ist fehlerfrei und natürlich. Nutze Standarddeutsch, keine veralteten Formen.",
    "- choice: 3 oder 4 Optionen, nur eine passt. Falsche Optionen sind typische Fehler von Spanischsprechenden.",
    "- gap: die Lösung ist ein einzelnes Wort oder eine kurze Form; schreib die Grundform in 'hint'.",
    "- order: 4 bis 9 Wörter, in 'options' gemischt (nie schon richtig sortiert), 'answer' ist der ganze Satz mit Satzzeichen.",
    "- Mische die Arten in einer Runde. Wechsle Themen und Alltagssituationen; manchmal kommen Mexiko oder Millys Hundeleben vor (Milly ist Monicas Schnauzerdame).",
    `- Anweisung, Erklärung und Übersetzung schreibst du auf ${LANG[opts.locale]}.`,
  ].join("\n");

  const user = [
    `Niveau: ${opts.level} (GER). ${LEVEL_GUIDE[opts.level]}`,
    topics.length ? `Grammatikthemen dieses Niveaus im Portal: ${topics.join(", ")}.` : "",
    opts.focus ? `Schwerpunkt dieser Runde: ${opts.focus}.` : "",
    `Erstelle genau ${ROUND_SIZE} neue Übungen.`,
    opts.avoid.length
      ? `Diese Sätze hatte die Person schon. Verwende sie und sehr ähnliche Sätze nicht noch einmal:\n${opts.avoid.map((s) => `- ${s}`).join("\n")}`
      : "",
  ]
    .filter(Boolean)
    .join("\n\n");

  const response = await client.beta.messages.parse({
    model: MODEL,
    max_tokens: 16000,
    betas: ["server-side-fallback-2026-07-01"],
    fallbacks: "default",
    output_config: { effort: "medium", format: betaZodOutputFormat(RoundSchema) },
    system,
    messages: [{ role: "user", content: user }],
  });

  if (response.stop_reason === "refusal") throw new Error("Anfrage abgelehnt");
  const parsed = response.parsed_output;
  if (!parsed) throw new Error("Antwort konnte nicht gelesen werden");
  return parsed.exercises.filter(isValid).slice(0, ROUND_SIZE);
}

/** Verwirft Übungen, die nicht zur jeweiligen Art passen. */
function isValid(ex: ExerciseContent) {
  if (ex.kind === "choice") return ex.sentence.includes("___") && ex.options.length >= 2 && ex.options.includes(ex.answer);
  if (ex.kind === "gap") return ex.sentence.includes("___") && ex.answer.trim().length > 0;
  return ex.options.length >= 3 && ex.answer.trim().length > 0;
}
