import "server-only";
import { BANK, type PoolItem } from "@/content/exercise-bank";
import a1 from "@/content/pool/a1.json";
import a2 from "@/content/pool/a2.json";
import b1 from "@/content/pool/b1.json";
import b2 from "@/content/pool/b2.json";
import c1 from "@/content/pool/c1.json";
import c2 from "@/content/pool/c2.json";
import med from "@/content/pool/med.json";
import tech from "@/content/pool/tech.json";
import jur from "@/content/pool/jur.json";
import ga1 from "@/content/pool/g-a1.json";
import ga2 from "@/content/pool/g-a2.json";
import gb1 from "@/content/pool/g-b1.json";
import gb2 from "@/content/pool/g-b2.json";
import gc1 from "@/content/pool/g-c1.json";
import gc2 from "@/content/pool/g-c2.json";
import vocab from "@/content/pool/vokabeln.json";
import texte from "@/content/pool/texte.json";
import { isLevel, MATCH_SEP, ROUND_SIZE, type Exercise, type Track } from "./types";
import { fromId, generate, templatesFor } from "@/lib/generator/templates";

/**
 * Übungsvorrat: handgeschriebene Beispiele + einmalig erzeugte Übungen (src/content/pool/*.json).
 * Runden werden nur hieraus gezogen, ohne KI-Aufruf und ohne laufende Kosten.
 */
const GENERATED = [a1, a2, b1, b2, c1, c2, med, tech, jur, ga1, ga2, gb1, gb2, gc1, gc2].flat() as PoolItem[];
const ALL: PoolItem[] = [...BANK.map((b) => ({ ...b, id: `bank-${b.id}` })), ...GENERATED];
const BY_ID = new Map(ALL.map((p) => [p.id, p]));
const VOCAB = vocab as unknown as Record<Track, [string, string, string][]>;
const TEXTS = texte as unknown as Record<string, { level: Track; title: string; text: string; listen?: boolean }>;
const MATCH_PAIRS = 5;

/** Regel-Generator nur für die Niveaus A1–B2, nicht für Module. */
const templatesOf = (t: Track) => (isLevel(t) ? templatesFor(t) : []);

/** Ist die Übung eine Hörübung? */
export const isListening = (p: { passage?: string }) => Boolean(p.passage && TEXTS[p.passage]?.listen);

export function poolSize(level: Track) {
  return templatesOf(level).length ? Infinity : ALL.filter((p) => p.level === level && p.kind !== "reading").length;
}

export function poolItem(id: string) {
  return BY_ID.get(id) ?? (id.startsWith("g-") ? fromId(id) : id.startsWith("m-") ? matchFromId(id) : null);
}

/**
 * Zuordnen-Übung aus 5 Wörtern der Vokabelliste. Die ID enthält die Positionen in der Liste
 * (Reihenfolge = rechte Spalte); links stehen die deutschen Wörter nach Position sortiert.
 */
function matchItem(level: Track, idx: number[]): PoolItem | null {
  const list = VOCAB[level] ?? [];
  if (idx.length !== MATCH_PAIRS || new Set(idx).size !== idx.length || idx.some((i) => !list[i])) return null;
  const pairs = idx.map((i) => ({ de: list[i][0], es: list[i][1], en: list[i][2] }));
  const left = [...idx].sort((a, b) => a - b).map((i) => list[i][0]);
  const show = (l: "es" | "en") => pairs.map((p) => `${p.de} = ${p[l]}`).join(" · ");
  return {
    id: `m-${level}-${idx.join(".")}`,
    level,
    kind: "match",
    topic: "Wortschatz",
    sentence: "",
    options: left,
    answer: pairs.map((p) => p.de).join(MATCH_SEP),
    pairs,
    explanation: { es: show("es"), de: show("en"), en: show("en") },
    translation: { es: "", en: "" },
  };
}

function matchFromId(id: string) {
  const m = /^m-([A-Z0-9-]+?)-([\d.]+)$/.exec(id);
  return m ? matchItem(m[1] as Track, m[2].split(".").map(Number)) : null;
}

function randomMatch(level: Track, seen: Set<string>): PoolItem | null {
  const n = (VOCAB[level] ?? []).length;
  if (n < MATCH_PAIRS) return null;
  for (let tries = 0; tries < 20; tries++) {
    const idx = shuffle([...Array(n).keys()]).slice(0, MATCH_PAIRS);
    // rechte Spalte darf nicht zufällig gleich sortiert sein wie die linke
    if (idx.every((v, i) => i === 0 || idx[i - 1] < v)) continue;
    const item = matchItem(level, idx);
    if (item && !seen.has(item.id)) return item;
  }
  return null;
}

/** Zwei noch nicht gelöste Fragen zu einem Lesetext; Texte mit den meisten offenen Fragen zuerst. */
function drawReading(level: Track, seen: Set<string>, count = 2): PoolItem[] {
  const open = new Map<string, PoolItem[]>();
  for (const p of ALL) {
    if (p.level !== level || p.kind !== "reading" || !p.passage || seen.has(p.id)) continue;
    open.set(p.passage, [...(open.get(p.passage) ?? []), p]);
  }
  const groups = shuffle([...open.values()].filter((g) => g.length >= count)).sort((a, b) => b.length - a.length);
  return groups.length ? groups[0].slice(0, count) : [];
}

type Locale = "es" | "de" | "en";

export function localize(p: PoolItem, locale: Locale, instructions: Record<Exercise["kind"] | "listening", string>): Exercise {
  const text = p.passage ? TEXTS[p.passage] : undefined;
  return {
    id: p.id,
    level: p.level,
    kind: p.kind,
    topic: p.topic,
    instruction: text?.listen ? instructions.listening : instructions[p.kind],
    sentence: p.sentence,
    hint: p.hint ?? "",
    options: p.options ?? [],
    answer: p.answer,
    alternatives: p.alternatives ?? [],
    explanation: p.explanation[locale],
    translation: locale === "de" ? "" : p.translation[locale],
    ...(p.pairs ? { right: p.pairs.map((x) => x[locale === "de" ? "en" : locale]) } : {}),
    ...(text && p.passage ? { passage: { id: p.passage, title: text.title, text: text.text, ...(text.listen ? { listen: true } : {}) } } : {}),
  };
}

/**
 * Zieht eine Runde (6 Übungen), ohne KI und ohne laufende Kosten:
 * - A1 bis B2: 2 handgeschriebene, 1 Zuordnen, 2 Fragen zu einem Lesetext, 1 aus dem Regel-Generator
 * - C1, C2: 3 handgeschriebene, 1 Zuordnen, 2 Fragen zu einem Lesetext
 * Fehlt etwas (z. B. alle Texte gelöst), wird mit handgeschriebenen Übungen aufgefüllt.
 * Der Lesetext steht immer am Ende der Runde, damit beide Fragen direkt hintereinander kommen.
 */
export function drawRound(level: Track, seen: Set<string>, size = ROUND_SIZE): PoolItem[] {
  const templates = templatesOf(level);
  const reading = drawReading(level, seen);
  const match = randomMatch(level, seen);
  const genWanted = templates.length ? 1 : 0;
  const fixed = reading.length + (match ? 1 : 0);
  const gen: PoolItem[] = [];
  const ids = new Set<string>();
  for (let tries = 0; gen.length < Math.min(genWanted, size - fixed) && tries < 40; tries++) {
    const g = generate(templates[(gen.length + tries) % templates.length]);
    if (seen.has(g.id) || ids.has(g.id)) continue;
    ids.add(g.id);
    gen.push(g);
  }
  const hand = drawHand(level, seen, Math.max(size - fixed - gen.length, 0));
  const head = shuffle([...hand, ...gen, ...(match ? [match] : [])]);
  // reicht der Vorrat nicht, mit Generator auffüllen
  for (let tries = 0; head.length + reading.length < size && templates.length && tries < size * 20; tries++) {
    const g = generate(templates[tries % templates.length]);
    if (seen.has(g.id) || ids.has(g.id)) continue;
    ids.add(g.id);
    head.push(g);
  }
  return [...head, ...reading];
}

function drawHand(level: Track, seen: Set<string>, size: number): PoolItem[] {
  const fresh = ALL.filter((p) => p.level === level && p.kind !== "reading" && !seen.has(p.id));
  shuffle(fresh);
  const picked: PoolItem[] = [];
  const topics = new Set<string>();
  const kinds = new Set<string>();
  // erst verschiedene Übungsarten, dann verschiedene Themen, dann auffüllen
  for (const p of fresh) {
    if (picked.length >= size) break;
    if (!kinds.has(p.kind) && !topics.has(p.topic)) {
      picked.push(p);
      kinds.add(p.kind);
      topics.add(p.topic);
    }
  }
  for (const p of fresh) {
    if (picked.length >= size) break;
    if (!picked.includes(p) && !topics.has(p.topic)) {
      picked.push(p);
      topics.add(p.topic);
    }
  }
  for (const p of fresh) {
    if (picked.length >= size) break;
    if (!picked.includes(p)) picked.push(p);
  }
  return picked;
}

function shuffle<T>(arr: T[]) {
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}
