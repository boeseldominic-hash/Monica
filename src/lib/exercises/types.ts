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
export function moduleOf(t: Track): "portal" | "med" | "tech" | "jur" | `goethe${"A1" | "A2" | "B1" | "B2" | "C1" | "C2"}` {
  if (t === "MED") return "med";
  if (t === "TECH") return "tech";
  if (t === "JUR") return "jur";
  if (t.startsWith("G-")) return `goethe${t.slice(2) as "A1" | "A2" | "B1" | "B2" | "C1" | "C2"}`;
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
 * - dictation: Diktat; der Browser liest answer vor, der Satz wird getippt (sentence leer)
 * - error:  Fehler finden; im Satz steht genau ein falsches Wort (answer), hint = richtige Form
 * - article: Artikel-Blitz; options = Nomen ohne Artikel, right = Übersetzungen,
 *           Antwort = Artikel in derselben Reihenfolge, mit " / " getrennt (ein Fehler zählt noch als richtig)
 * - sort:   Kategorien sortieren; options = Wörter, right = Kategorien, Antwort = Kategorie-Nummer je Wort mit " / "
 * - dialog: Dialog ergänzen; sentence = Gesprächszeilen (getrennt mit \n), eine Zeile mit "___", 3 Optionen
 * - transform: Satz umformen; sentence = Ausgangssatz, hint = Ziel (z. B. Passiv), 3 Umformungen zur Auswahl
 * - picture: Bildwortschatz; image = Bild (Hexcode), Antwort = Nomen mit Artikel. Art steht in der ID (p-A1-w/b/t-…):
 *           w = Wort wählen, b = Bild wählen (sentence = Wort, pictures = Bild je Option), t = Wort tippen
 * - build:  Wortbildung; sentence = Bedeutung, options = Bausteine (mit Ablenkern), Antwort = Bausteine mit " + ", hint = fertiges Wort
 */
export type ExerciseKind = "choice" | "gap" | "order" | "match" | "reading" | "dictation" | "error" | "article" | "sort" | "dialog" | "transform" | "build" | "picture" | "conjugate" | "scramble" | "halves" | "numbers" | "cases" | "opposites";
/** Alle Übungsarten in fester Reihenfolge (Statistik, Abzeichen). */
export const ALL_KINDS: ExerciseKind[] = ["choice", "gap", "order", "match", "reading", "dictation", "error", "article", "sort", "dialog", "transform", "build", "picture", "conjugate", "scramble", "halves", "numbers", "cases", "opposites"];
export const BUILD_SEP = " + ";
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
  /** picture: Bild (Hexcode) bzw. ein Bild je Option */
  image?: string;
  pictures?: string[];
  /** listen: Hörtext, wird vorgelesen und erst nach der Antwort gezeigt */
  passage?: { id: string; title: string; text: string; listen?: boolean };
};
export type Exercise = ExerciseContent & { id: string; level: Track };

export const ROUND_SIZE = 10;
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

/** Umlaute und ß wie auf einer Tastatur ohne Umlaute geschrieben. */
function plain(s: string) {
  return norm(s).replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
}

/** Abstand zweier Wörter/Sätze (Einfügen, Löschen, Ersetzen je 1). */
function distance(a: string, b: string) {
  if (Math.abs(a.length - b.length) > 3) return 99;
  let prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const cur = [i];
    for (let j = 1; j <= b.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[b.length];
}

/** Getippte Übungen (Lücke, Diktat) verzeihen kleine Tippfehler und fehlende Umlaute. */
export const TYPED_KINDS: ExerciseKind[] = ["gap", "dictation", "picture"];

/** Art einer Bildübung aus der ID: w = Wort wählen, b = Bild wählen, t = tippen. */
export const pictureMode = (id: string) => (/^p-[A-Z0-9]+-([wbt])-/.exec(id)?.[1] ?? "w") as "w" | "b" | "t";
/** Pfad eines Bildes der Bildübungen. */
export const pictureSrc = (code: string) => `/bilder/${code}.svg`;

/**
 * Bewertet eine Antwort: "exact" = genau richtig, "close" = fast richtig (zählt als richtig,
 * z. B. ae statt ä oder ein Tippfehler), "wrong" = falsch. Groß-/Kleinschreibung und Satzzeichen zählen nicht.
 */
export function grade(ex: Pick<ExerciseContent, "answer" | "alternatives"> & { kind?: ExerciseKind }, given: string): "exact" | "close" | "wrong" {
  const g = norm(given);
  if (ex.kind === "numbers") {
    // Ziffern vergleichen: Leerzeichen, €, "Uhr" und "Euro" zählen nicht
    const clean = (x: string) => x.toLowerCase().replace(/€|euro|uhr|\s/g, "").replace(/^0(\d)/, "$1");
    return [ex.answer, ...ex.alternatives].some((a) => clean(a) === clean(given)) ? "exact" : "wrong";
  }
  if (ex.kind === "conjugate") {
    // jede Form einzeln; nur fehlende Umlaute/ß gelten als fast richtig, keine Tippfehler (es geht um die Endung)
    const a = ex.answer.split(MATCH_SEP), b = given.split(MATCH_SEP);
    const res = a.map((x, i) => (norm(x) === norm(b[i] ?? "") ? "exact" : plain(x) === plain(b[i] ?? "") ? "close" : "wrong"));
    return res.includes("wrong") ? "wrong" : res.includes("close") ? "close" : "exact";
  }
  if (ex.kind === "article") {
    const a = ex.answer.split(MATCH_SEP), b = given.split(MATCH_SEP);
    const wrong = a.filter((x, i) => norm(x) !== norm(b[i] ?? "")).length;
    return wrong === 0 ? "exact" : wrong === 1 && a.length >= 4 ? "close" : "wrong";
  }
  const all = [ex.answer, ...ex.alternatives];
  if (all.some((a) => norm(a) === g)) return "exact";
  // Bildwörter: der Artikel muss stimmen, Tippfehler werden nur im Nomen verziehen
  if (ex.kind === "picture" && norm(ex.answer).split(" ")[0] !== g.split(" ")[0]) return "wrong";
  if (!ex.kind || !TYPED_KINDS.includes(ex.kind) || !g) return "wrong";
  if (all.some((a) => plain(a) === plain(given))) return "close";
  // Tippfehler: 1 Fehler bei Wörtern ab 5 Buchstaben, beim Diktat 1 Fehler je 20 Zeichen
  return all.some((a) => {
    const n = norm(a);
    const allowed = ex.kind === "dictation" ? Math.max(1, Math.floor(n.length / 20)) : n.length >= 5 ? 1 : 0;
    return allowed > 0 && distance(plain(a), plain(given)) <= allowed;
  })
    ? "close"
    : "wrong";
}

/** Prüft eine Antwort (fast richtig zählt als richtig). */
export function isCorrect(ex: Pick<ExerciseContent, "answer" | "alternatives"> & { kind?: ExerciseKind }, given: string) {
  return grade(ex, given) !== "wrong";
}

/** Kurzfassung einer gelösten Übung für das Archiv. */
export function archiveHeadline(ex: Pick<Exercise, "kind" | "sentence" | "answer" | "hint" | "explanation" | "passage">) {
  switch (ex.kind) {
    case "order":
    case "dictation":
      return ex.answer;
    case "match":
    case "article":
    case "conjugate":
    case "scramble":
    case "halves":
    case "numbers":
    case "cases":
    case "opposites":
    case "sort":
      return ex.explanation;
    case "error":
      return `${ex.sentence} → ${ex.answer} → ${ex.hint}`;
    case "reading":
      return `${ex.passage?.title ?? ""}: ${ex.sentence} → ${ex.answer}`;
    case "transform":
      return `${ex.sentence} → ${ex.answer}`;
    case "build":
      return `${ex.answer} = ${ex.hint}`;
    case "picture":
      return ex.explanation;
    default:
      return ex.sentence.replace(/\n/g, " · ").replace("___", `[${ex.answer}]`);
  }
}
/** Übungsarten, bei denen die Erklärung schon die Lösung ist (Archiv zeigt sie als Überschrift). */
export const SUMMARY_KINDS: ExerciseKind[] = ["match", "article", "sort", "conjugate", "scramble", "halves", "numbers", "cases", "opposites"];
