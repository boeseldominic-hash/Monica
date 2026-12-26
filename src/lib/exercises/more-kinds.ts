import type { PoolItem } from "@/content/exercise-bank";
import { NOUNS, SUBJECTS, VERBS, type Noun } from "@/lib/generator/lexicon";
import { DEF, INDEF, form } from "@/lib/generator/templates";
import { MATCH_SEP, type Track } from "./types";

/**
 * Übungsarten vom 2026-12-26, alle zur Laufzeit erzeugt (keine Kosten, kein Vorrat nötig):
 * - numbers:   Zahl, Preis oder Uhrzeit hören und mit Ziffern schreiben (A1–A2)
 * - cases:     markierten Satzteil einem Fall zuordnen (A2–B2)
 * - opposites: 5 Gegenteil-Paare zuordnen (A1–B2)
 * Die ID enthält alles, was zum Nachbauen nötig ist (Archiv, Statistik).
 */

const pick = <T,>(a: T[]) => a[Math.floor(Math.random() * a.length)];
const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
const L = (es: string, de: string, en: string) => ({ es, de, en });

/* ---------- Zahlen und Uhrzeiten hören ---------- */
const HOURS = ["zwölf", "eins", "zwei", "drei", "vier", "fünf", "sechs", "sieben", "acht", "neun", "zehn", "elf", "zwölf"];
const NUM_LEVELS: Track[] = ["A1", "A2"];
type NumKind = "n" | "p" | "t" | "i";

function numbersItem(level: Track, kind: NumKind, a: number, b: number): PoolItem | null {
  if (!NUM_LEVELS.includes(level)) return null;
  let speak = "", answer = "", alternatives: string[] = [], topic = "Zahlen";
  if (kind === "n") {
    if (a < 11 || a > (level === "A1" ? 100 : 9999)) return null;
    speak = String(a);
    answer = String(a);
  } else if (kind === "p") {
    if (a < 1 || a > 99 || b < 0 || b > 99) return null;
    const cents = String(b).padStart(2, "0");
    speak = `${a} Euro ${b ? b : ""}`.trim();
    answer = `${a},${cents}`;
    alternatives = [`${a}.${cents}`, ...(b === 0 ? [String(a)] : [])];
    topic = "Preise";
  } else if (kind === "t") {
    // offizielle Uhrzeit: 0–23 Uhr
    if (a < 0 || a > 23 || b < 0 || b > 55 || b % 5) return null;
    speak = b ? `${a} Uhr ${b}` : `${a} Uhr`;
    answer = `${a}:${String(b).padStart(2, "0")}`;
    alternatives = [`${String(a).padStart(2, "0")}:${String(b).padStart(2, "0")}`, `${a}.${String(b).padStart(2, "0")}`];
    topic = "Uhrzeit";
  } else {
    // umgangssprachlich: Viertel nach, halb, Viertel vor (A1 nur halb und volle Stunde)
    const steps = level === "A1" ? [0, 30] : [0, 15, 30, 45];
    if (a < 1 || a > 12 || !steps.includes(b)) return null;
    const next = HOURS[a % 12 + 1];
    speak = b === 0 ? `Es ist ${HOURS[a]} Uhr.` : b === 15 ? `Es ist Viertel nach ${HOURS[a]}.` : b === 30 ? `Es ist halb ${next}.` : `Es ist Viertel vor ${next}.`;
    const mm = String(b).padStart(2, "0");
    answer = `${a}:${mm}`;
    const pm = a === 12 ? 0 : a + 12;
    alternatives = [`${pm}:${mm}`, `${String(pm).padStart(2, "0")}:${mm}`, `${String(a).padStart(2, "0")}:${mm}`, `${a}.${mm}`, `${pm}.${mm}`];
    topic = "Uhrzeit";
  }
  return {
    id: `z-${level}-${kind}-${a}-${b}`,
    level,
    kind: "numbers",
    topic,
    sentence: speak,
    options: [],
    answer,
    alternatives,
    explanation: L(`Se dice: «${speak}» = ${answer}`, `Gesagt: „${speak}“ = ${answer}`, `Said: “${speak}” = ${answer}`),
    translation: { es: "", en: "" },
  };
}
export function numbersFromId(id: string) {
  const m = /^z-([A-Z0-9]+)-([npti])-(\d+)-(\d+)$/.exec(id);
  return m ? numbersItem(m[1] as Track, m[2] as NumKind, Number(m[3]), Number(m[4])) : null;
}
export function randomNumbers(level: Track, seen: Set<string>): PoolItem | null {
  if (!NUM_LEVELS.includes(level)) return null;
  for (let tries = 0; tries < 20; tries++) {
    const kind = pick<NumKind>(["n", "n", "p", "t", "i"]);
    const r = (lo: number, hi: number) => lo + Math.floor(Math.random() * (hi - lo + 1));
    const item =
      kind === "n" ? numbersItem(level, kind, level === "A1" ? r(13, 99) : pick([r(21, 99), r(101, 999), r(1001, 2999)]), 0)
      : kind === "p" ? numbersItem(level, kind, r(1, 49), pick([0, 50, 99, r(10, 95)]))
      : kind === "t" ? numbersItem(level, kind, r(6, 23), r(0, 11) * 5)
      : numbersItem(level, kind, r(1, 12), pick(level === "A1" ? [0, 30] : [0, 15, 30, 45]));
    if (item && !seen.has(item.id)) return item;
  }
  return null;
}

/* ---------- Fall erkennen ---------- */
const CASE_LEVELS: Track[] = ["A2", "B1", "B2"];
const CASE_NAMES = ["Nominativ", "Akkusativ", "Dativ", "Genitiv"] as const;
const WHY = {
  sub: L("Es el sujeto: ¿quién hace algo?", "Subjekt: Wer tut etwas?", "It's the subject: who does something?"),
  sein: L("Después de «sein» va nominativo.", "Nach „sein“ steht der Nominativ.", "After “sein” comes the nominative."),
  obj: L("Objeto directo: ¿qué/a quién? → acusativo.", "Direktes Objekt: Wen oder was? → Akkusativ.", "Direct object: whom or what? → accusative."),
  rec: L("Quien recibe algo: ¿a quién? → dativo.", "Empfänger: Wem? → Dativ.", "The receiver: to whom? → dative."),
  mit: L("«mit» y «von» siempre llevan dativo.", "„mit“ und „von“ stehen immer mit Dativ.", "“mit” and “von” always take the dative."),
  fur: L("«für» y «ohne» siempre llevan acusativo.", "„für“ und „ohne“ stehen immer mit Akkusativ.", "“für” and “ohne” always take the accusative."),
  gen: L("¿De quién? → genitivo.", "Wessen? → Genitiv.", "Whose? → genitive."),
  weg: L("«wegen» y «trotz» llevan genitivo.", "„wegen“ und „trotz“ stehen mit Genitiv.", "“wegen” and “trotz” take the genitive."),
};
type Pattern = "sub" | "sein" | "obj" | "rec" | "mit" | "fur" | "gen" | "weg";
const PATTERNS: Record<Track, Pattern[]> = { A2: ["sub", "sein", "obj", "rec", "mit", "fur"], B1: ["sub", "sein", "obj", "rec", "mit", "fur", "gen"], B2: ["obj", "rec", "mit", "fur", "gen", "weg"] } as Record<Track, Pattern[]>;
const people = NOUNS.map((n, i) => [n, i] as const).filter(([n]) => n.cats.includes("person") || n.cats.includes("animal"));
const things = NOUNS.map((n, i) => [n, i] as const).filter(([n]) => !n.cats.includes("person") && !n.mass);
const objVerbs = VERBS.map((v, i) => [v, i] as const).filter(([v]) => v.obj?.length && !v.dat);
const datVerbs = VERBS.map((v, i) => [v, i] as const).filter(([v]) => v.dat?.length);
const np = (n: Noun, c: "nom" | "acc" | "dat" | "gen") => `${DEF[c][n.g]} ${form(n, c)}`;

/** a, b, c = Indizes (Subjekt, Verb, Nomen) je nach Muster. */
function casesItem(level: Track, pat: Pattern, a: number, b: number, c: number): PoolItem | null {
  if (!PATTERNS[level]?.includes(pat)) return null;
  const S = SUBJECTS[a], V = VERBS[b], N = NOUNS[c];
  if (!N) return null;
  let before = "", mark = "", after = "", answer: (typeof CASE_NAMES)[number];
  const isPerson = N.cats.includes("person") || N.cats.includes("animal");
  switch (pat) {
    case "sub":
      if (!N.cats.includes("person") || !V?.obj?.length || V.dat) return null;
      mark = cap(np(N, "nom"));
      after = ` ${V.pres[2]} gern.`;
      answer = "Nominativ";
      break;
    case "sein":
      if (isPerson || N.mass) return null;
      before = "Das ist ";
      mark = `${INDEF.nom[N.g]} ${N.s}`;
      after = ".";
      answer = "Nominativ";
      break;
    case "obj":
      if (!S || !V?.obj?.some((x) => N.cats.includes(x)) || V.dat) return null;
      before = `${S.de} ${V.pres[S.p]} `;
      mark = np(N, "acc");
      after = ".";
      answer = "Akkusativ";
      break;
    case "rec": {
      if (!S || !V?.dat || !N.cats.includes("person")) return null;
      const o = NOUNS.find((x) => V.obj!.some((k) => x.cats.includes(k)) && !x.mass);
      if (!o) return null;
      before = `${S.de} ${V.pres[S.p]} `;
      mark = np(N, "dat");
      after = ` ${DEF.acc[o.g]} ${o.s}.`;
      answer = "Dativ";
      break;
    }
    case "mit":
      if (!S || !isPerson) return null;
      before = a % 2 ? `${S.de} ${["spreche", "sprichst", "spricht", "sprechen", "sprecht", "sprechen"][S.p]} mit ` : `${S.de} ${["bekomme", "bekommst", "bekommt", "bekommen", "bekommt", "bekommen"][S.p]} eine Nachricht von `;
      mark = np(N, "dat");
      after = ".";
      answer = "Dativ";
      break;
    case "fur":
      if (!isPerson) return null;
      before = a % 2 ? "Das Geschenk ist für " : "Wir machen den Ausflug ohne ";
      mark = np(N, "acc");
      after = ".";
      answer = "Akkusativ";
      break;
    case "gen": {
      if (!N.cats.includes("person")) return null;
      const owned = things.filter(([x]) => x.cats.some((k) => ["vehicle", "device", "clothing", "furniture", "thing"].includes(k)));
      const t = owned[b % owned.length]?.[0];
      if (!t) return null;
      before = `${cap(DEF.nom[t.g])} ${t.s} `;
      mark = np(N, "gen");
      after = " ist neu.";
      answer = "Genitiv";
      break;
    }
    case "weg":
      before = a % 2 ? "Wegen " : "Trotz ";
      if (!REASONS[c]) return null;
      mark = REASONS[c];
      after = a % 2 ? " bin ich spät gekommen." : " war der Tag schön.";
      answer = "Genitiv";
      break;
  }
  const options = level === "A2" ? CASE_NAMES.slice(0, 3) : [...CASE_NAMES];
  const why = WHY[pat];
  return {
    id: `c-${level}-${pat}-${a}-${b}-${c}`,
    level,
    kind: "cases",
    topic: "Fälle",
    sentence: `${before}[${mark}]${after}`,
    options: [...options],
    answer,
    explanation: L(`${mark} → ${answer}. ${why.es}`, `${mark} → ${answer}. ${why.de}`, `${mark} → ${answer}. ${why.en}`),
    translation: { es: "", en: "" },
  };
}
const REASONS = ["des Wetters", "des Regens", "des Staus", "des Streiks", "der Krankheit", "der Prüfung", "der Hitze", "des Lärms"];
export function casesFromId(id: string) {
  const m = /^c-([A-Z0-9]+)-([a-z]+)-(\d+)-(\d+)-(\d+)$/.exec(id);
  return m ? casesItem(m[1] as Track, m[2] as Pattern, Number(m[3]), Number(m[4]), Number(m[5])) : null;
}
export function randomCases(level: Track, seen: Set<string>): PoolItem | null {
  const pats = PATTERNS[level];
  if (!CASE_LEVELS.includes(level) || !pats) return null;
  for (let tries = 0; tries < 40; tries++) {
    const pat = pick(pats);
    const a = Math.floor(Math.random() * SUBJECTS.length);
    const [v, vi] = pat === "rec" ? pick(datVerbs) : pick(objVerbs);
    let ci: number;
    if (pat === "obj") {
      const fit = things.filter(([n]) => v.obj!.some((k) => n.cats.includes(k)));
      if (!fit.length) continue;
      ci = pick(fit)[1];
    } else if (pat === "weg") ci = Math.floor(Math.random() * REASONS.length);
    else if (pat === "sein") ci = pick(things)[1];
    else ci = pick(people)[1];
    const item = casesItem(level, pat, a, vi, ci);
    if (item && !seen.has(item.id)) return item;
  }
  return null;
}

/* ---------- Gegenteile ---------- */
const OPPOSITES: Partial<Record<Track, [string, string][]>> = {
  A1: [
    ["groß", "klein"], ["alt", "jung"], ["neu", "alt"], ["heiß", "kalt"], ["schnell", "langsam"], ["teuer", "billig"], ["lang", "kurz"],
    ["hell", "dunkel"], ["gut", "schlecht"], ["laut", "leise"], ["viel", "wenig"], ["früh", "spät"], ["richtig", "falsch"], ["voll", "leer"],
    ["offen", "geschlossen"], ["links", "rechts"], ["oben", "unten"], ["kommen", "gehen"], ["kaufen", "verkaufen"], ["fragen", "antworten"],
    ["Tag", "Nacht"], ["Sommer", "Winter"], ["immer", "nie"], ["hier", "dort"], ["ja", "nein"], ["schön", "hässlich"], ["dick", "dünn"],
    ["Anfang", "Ende"], ["mit", "ohne"], ["leicht", "schwer"],
  ],
  A2: [
    ["öffnen", "schließen"], ["anfangen", "aufhören"], ["gewinnen", "verlieren"], ["einsteigen", "aussteigen"], ["ankommen", "abfahren"],
    ["einschalten", "ausschalten"], ["lachen", "weinen"], ["vergessen", "sich erinnern"], ["gesund", "krank"], ["glücklich", "traurig"],
    ["sauber", "schmutzig"], ["nass", "trocken"], ["stark", "schwach"], ["reich", "arm"], ["breit", "schmal"], ["tief", "flach"],
    ["fleißig", "faul"], ["höflich", "unhöflich"], ["mutig", "ängstlich"], ["bequem", "unbequem"], ["Eingang", "Ausgang"],
    ["Frage", "Antwort"], ["Erfolg", "Misserfolg"], ["Freund", "Feind"], ["vorne", "hinten"], ["innen", "außen"], ["zuerst", "zuletzt"],
    ["ledig", "verheiratet"], ["süß", "salzig"], ["erlauben", "verbieten"],
  ],
  B1: [
    ["zunehmen", "abnehmen"], ["steigen", "sinken"], ["annehmen", "ablehnen"], ["loben", "kritisieren"], ["sparen", "ausgeben"],
    ["einziehen", "ausziehen"], ["einstellen", "entlassen"], ["zustimmen", "widersprechen"], ["erlaubt", "verboten"], ["möglich", "unmöglich"],
    ["einfach", "kompliziert"], ["sicher", "gefährlich"], ["freiwillig", "obligatorisch"], ["öffentlich", "privat"], ["ehrlich", "unehrlich"],
    ["Vorteil", "Nachteil"], ["Gewinn", "Verlust"], ["Angebot", "Nachfrage"], ["Import", "Export"], ["Mehrheit", "Minderheit"],
    ["optimistisch", "pessimistisch"], ["geduldig", "ungeduldig"], ["pünktlich", "unpünktlich"], ["selten", "häufig"], ["vorher", "nachher"],
    ["Arbeitgeber", "Arbeitnehmer"], ["Ankunft", "Abfahrt"], ["Einnahmen", "Ausgaben"], ["bestehen", "durchfallen"], ["aufwachen", "einschlafen"],
  ],
  B2: [
    ["fördern", "behindern"], ["zulassen", "verhindern"], ["bestätigen", "widerlegen"], ["vereinfachen", "erschweren"], ["betonen", "herunterspielen"],
    ["vorübergehend", "dauerhaft"], ["ausdrücklich", "stillschweigend"], ["oberflächlich", "gründlich"], ["sachlich", "emotional"],
    ["großzügig", "geizig"], ["bescheiden", "überheblich"], ["konkret", "abstrakt"], ["freiwillig", "verpflichtend"], ["zentral", "dezentral"],
    ["Ursache", "Wirkung"], ["Theorie", "Praxis"], ["Zustimmung", "Ablehnung"], ["Aufschwung", "Rezession"], ["Überfluss", "Mangel"],
    ["Fortschritt", "Rückschritt"], ["zunehmend", "abnehmend"], ["eindeutig", "zweideutig"], ["vorsichtig", "leichtsinnig"], ["sparsam", "verschwenderisch"],
    ["zuverlässig", "unzuverlässig"], ["legal", "illegal"], ["aktiv", "passiv"], ["Vorderseite", "Rückseite"], ["Befürworter", "Gegner"], ["entlasten", "belasten"],
  ],
};
const OPP_PAIRS = 5;
function oppositesItem(level: Track, idx: number[]): PoolItem | null {
  const list = OPPOSITES[level];
  if (!list || idx.length !== OPP_PAIRS || new Set(idx).size !== OPP_PAIRS || idx.some((i) => !list[i])) return null;
  const rows = idx.map((i) => list[i]);
  // ein Wort darf nicht doppelt vorkommen (z. B. "alt" in alt–jung und neu–alt)
  const words = rows.flat();
  if (new Set(words).size !== words.length) return null;
  const show = rows.map(([x, y]) => `${x} ↔ ${y}`).join(" · ");
  return {
    id: `o-${level}-${idx.join(".")}`,
    level,
    kind: "opposites",
    topic: "Gegenteile",
    sentence: "",
    options: rows.map((r) => r[0]).sort((x, y) => x.localeCompare(y, "de")),
    answer: rows.map((r) => r[0]).join(MATCH_SEP),
    pairs: rows.map(([x, y]) => ({ de: x, es: y, en: y })),
    explanation: L(show, show, show),
    translation: { es: "", en: "" },
  };
}
export function oppositesFromId(id: string) {
  const m = /^o-([A-Z0-9]+)-([\d.]+)$/.exec(id);
  return m ? oppositesItem(m[1] as Track, m[2].split(".").map(Number)) : null;
}
export function randomOpposites(level: Track, seen: Set<string>): PoolItem | null {
  const list = OPPOSITES[level];
  if (!list) return null;
  for (let tries = 0; tries < 30; tries++) {
    const idx = [...list.keys()].sort(() => Math.random() - 0.5).slice(0, OPP_PAIRS);
    const item = oppositesItem(level, idx);
    if (item && !seen.has(item.id) && item.answer.split(MATCH_SEP).join() !== (item.options ?? []).join()) return item;
  }
  return null;
}
