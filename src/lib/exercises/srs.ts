import { grade } from "./types";

/**
 * Vokabeltrainer mit Wiederholung in wachsenden Abständen (Leitner-Kästen).
 * Kasten 0 = neu oder zuletzt falsch, jeder richtige Treffer schiebt das Wort einen Kasten weiter.
 * Läuft im Browser und auf dem Server.
 */
export type SrsCard = { box: number; due: string; right: number; wrong: number; last: string };
export type SrsState = { cards: Record<string, SrsCard>; days: string[] };

/** Tage bis zur nächsten Wiederholung je Kasten. */
export const INTERVALS = [0, 1, 2, 4, 7, 15, 30] as const;
export const MAX_BOX = INTERVALS.length - 1;
/** Ab diesem Kasten gilt ein Wort als „sitzt". */
export const KNOWN_BOX = 4;
export const NEW_PER_SESSION = 10;
export const SESSION_SIZE = 20;

export const srsKey = (de: string) => de.trim().toLowerCase();

export const localDay = (d: Date) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
const addDays = (d: Date, n: number) => localDay(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n));

/** Neues Ergebnis für ein Wort nach einer Antwort. */
export function review(card: SrsCard | undefined, ok: boolean, now = new Date()): SrsCard {
  const box = ok ? Math.min(MAX_BOX, (card?.box ?? 0) + 1) : 0;
  return {
    box,
    due: addDays(now, ok ? INTERVALS[box] : 0),
    right: (card?.right ?? 0) + (ok ? 1 : 0),
    wrong: (card?.wrong ?? 0) + (ok ? 0 : 1),
    last: now.toISOString(),
  };
}

/** Wörter für eine Sitzung: zuerst fällige (älteste zuerst), dann bis zu 10 neue. */
export function buildSession<T extends { de: string }>(words: T[], cards: Record<string, SrsCard>, now = new Date()) {
  const today = localDay(now);
  const due = words
    .filter((w) => cards[srsKey(w.de)] && cards[srsKey(w.de)].due <= today)
    .sort((a, b) => cards[srsKey(a.de)].due.localeCompare(cards[srsKey(b.de)].due) || cards[srsKey(a.de)].box - cards[srsKey(b.de)].box);
  const fresh = words.filter((w) => !cards[srsKey(w.de)]);
  const queue = [...due.slice(0, SESSION_SIZE), ...fresh.slice(0, Math.max(0, Math.min(NEW_PER_SESSION, SESSION_SIZE - due.length)))];
  // leicht mischen, damit nicht immer dieselbe Reihenfolge kommt
  for (let i = queue.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [queue[i], queue[j]] = [queue[j], queue[i]];
  }
  return queue;
}

export function srsSummary(words: { de: string }[], cards: Record<string, SrsCard>, now = new Date()) {
  const today = localDay(now);
  let due = 0, fresh = 0, known = 0;
  let next: string | null = null;
  for (const w of words) {
    const c = cards[srsKey(w.de)];
    if (!c) fresh++;
    else {
      if (c.due <= today) due++;
      else if (!next || c.due < next) next = c.due;
      if (c.box >= KNOWN_BOX) known++;
    }
  }
  return { due, fresh, known, total: words.length, next };
}

const ARTICLE = /^(der|die|das)\s+/i;

/** Prüft ein getipptes Wort. "article" = Wort richtig, Artikel fehlt oder falsch (zählt als falsch). */
export function checkWord(de: string, given: string): "exact" | "close" | "article" | "wrong" {
  const g = grade({ answer: de, alternatives: [], kind: "gap" }, given);
  if (g !== "wrong") return g;
  if (ARTICLE.test(de)) {
    const bare = de.replace(ARTICLE, "");
    const gb = given.trim().replace(ARTICLE, "");
    if (grade({ answer: bare, alternatives: [], kind: "gap" }, gb) !== "wrong") return "article";
  }
  return "wrong";
}

export type TrainerVerdict = "exact" | "close" | "synonym" | "article" | "wrong";

/**
 * Wie checkWord, akzeptiert aber auch Synonyme (zählt als richtig, nennt das gesuchte Wort).
 * word = das Wort, auf das sich der Hinweis bezieht (bei Artikelfehler am Synonym das Synonym).
 */
export function checkAnswer(de: string, given: string, alts: string[] = []): { result: TrainerVerdict; word: string } {
  const r = checkWord(de, given);
  if (r === "exact" || r === "close") return { result: r, word: de };
  for (const a of alts) {
    const ra = checkWord(a, given);
    if (ra === "exact" || ra === "close") return { result: "synonym", word: de };
  }
  if (r === "article") return { result: r, word: de };
  for (const a of alts) if (checkWord(a, given) === "article") return { result: "article", word: a };
  return { result: "wrong", word: de };
}

/** Speicher im Browser (Vorschau und Zwischenspeicher für angemeldete Schüler). */
export const SRS_KEY = "dcm-srs-v1";
export function loadSrs(): SrsState {
  if (typeof window === "undefined") return { cards: {}, days: [] };
  try {
    const s = JSON.parse(localStorage.getItem(SRS_KEY) ?? "{}");
    return { cards: s.cards ?? {}, days: s.days ?? [] };
  } catch {
    return { cards: {}, days: [] };
  }
}
export function saveSrs(s: SrsState) {
  localStorage.setItem(SRS_KEY, JSON.stringify({ cards: s.cards, days: s.days.slice(-400) }));
}
