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
import sortSets from "@/content/pool/sortieren.json";
import pictures from "@/content/pool/bilder.json";
import { isLevel, MATCH_SEP, ROUND_SIZE, pictureMode, type Exercise, type Track } from "./types";
import { fromId, generate, templatesFor } from "@/lib/generator/templates";
import { VERBS } from "@/lib/generator/lexicon";
import { casesFromId, numbersFromId, oppositesFromId, randomCases, randomNumbers, randomOpposites } from "./more-kinds";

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
type L3 = { es: string; de: string; en: string };
const SORT_SETS = sortSets as unknown as Record<string, { levels: Track[]; topic: string; cats: { label: L3; words: string[] }[] }>;
const ARTICLE_WORDS = 6;
const SORT_WORDS = 6;
/** Artikel-Blitz nur auf A1 und A2: Nomen mit Artikel aus der Vokabelliste (ein Wort, kein Plural). */
const ARTICLE_LEVELS: Track[] = ["A1", "A2"];
const isArticleNoun = (de: string) => /^(der|die|das) [A-ZÄÖÜ][^\s(]+$/.test(de) && !PLURAL_ONLY.has(de);
const PLURAL_ONLY = new Set(["die Eltern", "die Großeltern", "die Geschwister", "die Leute", "die Ferien", "die Kinder"]);

/** Regel-Generator nur für die Niveaus A1–B2, nicht für Module. */
const templatesOf = (t: Track) => (isLevel(t) ? templatesFor(t) : []);

/** Ist die Übung eine Hörübung? */
export const isListening = (p: { passage?: string }) => Boolean(p.passage && TEXTS[p.passage]?.listen);

export function poolSize(level: Track) {
  return templatesOf(level).length ? Infinity : ALL.filter((p) => p.level === level && p.kind !== "reading").length;
}

export function poolItem(id: string) {
  return (
    BY_ID.get(id) ??
    (id.startsWith("g-") ? fromId(id) : id.startsWith("m-") ? matchFromId(id) : id.startsWith("a-") ? articleFromId(id) : id.startsWith("s-") ? sortFromId(id) : id.startsWith("p-") ? pictureFromId(id) : id.startsWith("k-") ? conjugateFromId(id) : id.startsWith("w-") ? scrambleFromId(id) : id.startsWith("h-") ? halvesFromId(id) : id.startsWith("z-") ? numbersFromId(id) : id.startsWith("c-") ? casesFromId(id) : id.startsWith("o-") ? oppositesFromId(id) : null)
  );
}

/** Artikel-Blitz: 6 Nomen aus der Vokabelliste; ID = Positionen in der Liste. */
function articleItem(level: Track, idx: number[]): PoolItem | null {
  const list = VOCAB[level] ?? [];
  if (!ARTICLE_LEVELS.includes(level) || idx.length !== ARTICLE_WORDS || new Set(idx).size !== idx.length || idx.some((i) => !list[i] || !isArticleNoun(list[i][0])))
    return null;
  const rows = idx.map((i) => list[i]);
  const split = (de: string) => de.split(" ") as [string, string];
  const show = (l: 1 | 2) => rows.map((r) => `${r[0]} (${r[l]})`).join(" · ");
  return {
    id: `a-${level}-${idx.join(".")}`,
    level,
    kind: "article",
    topic: "Artikel",
    sentence: "",
    options: rows.map((r) => split(r[0])[1]),
    answer: rows.map((r) => split(r[0])[0]).join(MATCH_SEP),
    pairs: rows.map((r) => ({ de: r[0], es: r[1], en: r[2] })),
    explanation: { es: show(1), de: show(2), en: show(2) },
    translation: { es: "", en: "" },
  };
}
function articleFromId(id: string) {
  const m = /^a-(A1|A2)-([\d.]+)$/.exec(id);
  return m ? articleItem(m[1] as Track, m[2].split(".").map(Number)) : null;
}
function randomArticle(level: Track, seen: Set<string>): PoolItem | null {
  const nouns = (VOCAB[level] ?? []).flatMap((r, i) => (isArticleNoun(r[0]) ? [i] : []));
  if (!ARTICLE_LEVELS.includes(level) || nouns.length < ARTICLE_WORDS) return null;
  for (let tries = 0; tries < 20; tries++) {
    const item = articleItem(level, shuffle([...nouns]).slice(0, ARTICLE_WORDS));
    if (item && !seen.has(item.id)) return item;
  }
  return null;
}

/** Kategorien sortieren: 6 Wörter aus einem Set (aus jeder Kategorie mindestens eins). ID = Set + Positionen. */
function sortItem(setId: string, idx: number[], level?: Track): PoolItem | null {
  const set = SORT_SETS[setId];
  if (!set || idx.length !== SORT_WORDS || new Set(idx).size !== idx.length) return null;
  const flat = set.cats.flatMap((c, ci) => c.words.map((w) => ({ w, ci })));
  if (idx.some((i) => !flat[i])) return null;
  const picked = idx.map((i) => flat[i]);
  const lvl = level ?? set.levels[0];
  const show = (l: keyof L3) =>
    set.cats.map((c, ci) => `${c.label[l]}: ${picked.filter((p) => p.ci === ci).map((p) => p.w).join(", ")}`).filter((x) => !x.endsWith(": ")).join(" · ");
  return {
    id: `s-${setId}-${idx.join(".")}`,
    level: lvl,
    kind: "sort",
    topic: set.topic,
    sentence: "",
    options: picked.map((p) => p.w),
    answer: picked.map((p) => String(p.ci)).join(MATCH_SEP),
    cats: set.cats.map((c) => c.label),
    explanation: { es: show("es"), de: show("de"), en: show("en") },
    translation: { es: "", en: "" },
  };
}
function sortFromId(id: string) {
  const m = /^s-([a-z0-9]+)-([\d.]+)$/.exec(id);
  return m ? sortItem(m[1], m[2].split(".").map(Number)) : null;
}
function randomSort(level: Track, seen: Set<string>): PoolItem | null {
  const ids = Object.keys(SORT_SETS).filter((k) => SORT_SETS[k].levels.includes(level));
  if (!ids.length) return null;
  for (let tries = 0; tries < 30; tries++) {
    const sid = ids[Math.floor(Math.random() * ids.length)];
    const set = SORT_SETS[sid];
    // aus jeder Kategorie eins, Rest zufällig
    const byCat = set.cats.map((c, ci) => shuffle(c.words.map((_, wi) => set.cats.slice(0, ci).reduce((n, x) => n + x.words.length, 0) + wi)));
    const first = byCat.map((l) => l[0]);
    const rest = shuffle(byCat.flatMap((l) => l.slice(1))).slice(0, SORT_WORDS - first.length);
    const item = sortItem(sid, shuffle([...first, ...rest]));
    if (item && !seen.has(item.id)) return { ...item, level };
  }
  return null;
}

/**
 * Bildübungen (A1–B1) aus dem Bildwortschatz (src/content/pool/bilder.json, OpenMoji-Bilder in public/bilder):
 * - w: Bild sehen, eines von 4 Wörtern mit Artikel wählen
 * - b: Wort lesen, eines von 4 Bildern antippen
 * - t: Bild sehen, Wort mit Artikel tippen (kleine Tippfehler zählen als fast richtig)
 * ID = p-<Niveau>-<Art>-<Ziel>[.<Ablenker>…], Zahlen = Positionen in der Liste.
 */
const PICTURES = pictures as unknown as Record<string, [string, string, string, string][]>;
const PICTURE_OPTIONS = 4;
const plainWord = (s: string) => s.toLowerCase().replace(/ä/g, "ae").replace(/ö/g, "oe").replace(/ü/g, "ue").replace(/ß/g, "ss");
/** Ablenker dürfen dem Ziel nicht zu ähnlich sein (sonst würde die Tippfehler-Toleranz sie als richtig werten). */
function tooClose(a: string, b: string) {
  const x = plainWord(a), y = plainWord(b);
  if (Math.abs(x.length - y.length) > 2) return false;
  let prev = Array.from({ length: y.length + 1 }, (_, i) => i);
  for (let i = 1; i <= x.length; i++) {
    const cur = [i];
    for (let j = 1; j <= y.length; j++) cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (x[i - 1] === y[j - 1] ? 0 : 1));
    prev = cur;
  }
  return prev[y.length] <= 2;
}
function pictureItem(level: Track, mode: string, idx: number[]): PoolItem | null {
  const list = PICTURES[level] ?? [];
  const want = mode === "t" ? 1 : PICTURE_OPTIONS;
  if (!["w", "b", "t"].includes(mode) || idx.length !== want || new Set(idx).size !== idx.length || idx.some((i) => !list[i])) return null;
  const rows = idx.map((i) => list[i]);
  const [de, es, en, img] = rows[0];
  if (rows.slice(1).some((r) => tooClose(r[0], de))) return null;
  const opts = [...rows].sort((a, b) => a[0].localeCompare(b[0], "de"));
  return {
    id: `p-${level}-${mode}-${idx.join(".")}`,
    level,
    kind: "picture",
    topic: "Bildwörter",
    sentence: mode === "b" ? de : "",
    options: mode === "t" ? [] : opts.map((r) => r[0]),
    answer: de,
    explanation: { es: `${de} = ${es}`, de: `${de} = ${en}`, en: `${de} = ${en}` },
    translation: { es: "", en: "" },
    image: mode === "b" ? undefined : img,
    pictures: mode === "b" ? opts.map((r) => r[3]) : undefined,
  };
}
function pictureFromId(id: string) {
  const m = /^p-(A1|A2|B1)-([wbt])-([\d.]+)$/.exec(id);
  return m ? pictureItem(m[1] as Track, m[2], m[3].split(".").map(Number)) : null;
}
function randomPicture(level: Track, seen: Set<string>): PoolItem | null {
  const list = PICTURES[level] ?? [];
  if (list.length < PICTURE_OPTIONS + 2) return null;
  for (let tries = 0; tries < 30; tries++) {
    const mode = ["w", "b", "t"][Math.floor(Math.random() * 3)];
    const target = Math.floor(Math.random() * list.length);
    const others = shuffle([...list.keys()].filter((i) => i !== target && !tooClose(list[i][0], list[target][0])));
    const item = pictureItem(level, mode, mode === "t" ? [target] : [target, ...others.slice(0, PICTURE_OPTIONS - 1)]);
    if (item && !seen.has(item.id)) return item;
  }
  return null;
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

/* ---------- Konjugation (2026-12-26): 3 von 6 Verbformen tippen, aus der Verbliste des Generators ---------- */
const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];
const CONJ_LEVELS: Partial<Record<Track, ("p" | "t")[]>> = { A1: ["p"], A2: ["p"], B1: ["p", "t"], B2: ["t"] };
const TENSE_NAME = { p: { es: "Präsens (presente)", de: "Präsens", en: "Präsens (present)" }, t: { es: "Präteritum (pasado)", de: "Präteritum", en: "Präteritum (simple past)" } };
function conjugateItem(level: Track, tense: "p" | "t", vi: number, blanks: number[]): PoolItem | null {
  const verb = VERBS[vi];
  if (!verb || !CONJ_LEVELS[level]?.includes(tense) || blanks.length !== 3 || new Set(blanks).size !== 3 || blanks.some((b) => b < 0 || b > 5)) return null;
  const forms = tense === "p" ? verb.pres : verb.prat;
  const sorted = [...blanks].sort((a, b) => a - b);
  const table = PERSONS.map((pr, i) => `${pr} ${forms[i]}`).join(" · ");
  return {
    id: `k-${level}-${tense}-${vi}-${sorted.join(".")}`,
    level,
    kind: "conjugate",
    topic: TENSE_NAME[tense].de,
    sentence: verb.inf,
    hint: TENSE_NAME[tense],
    options: forms.map((f, i) => (sorted.includes(i) ? "" : f)),
    answer: sorted.map((i) => forms[i]).join(MATCH_SEP),
    explanation: { es: table, de: table, en: table },
    translation: { es: "", en: "" },
  };
}
function conjugateFromId(id: string) {
  const m = /^k-([A-Z0-9]+)-([pt])-(\d+)-([\d.]+)$/.exec(id);
  return m ? conjugateItem(m[1] as Track, m[2] as "p" | "t", Number(m[3]), m[4].split(".").map(Number)) : null;
}
function randomConjugate(level: Track, seen: Set<string>): PoolItem | null {
  const tenses = CONJ_LEVELS[level];
  if (!tenses) return null;
  for (let tries = 0; tries < 20; tries++) {
    const tense = tenses[Math.floor(Math.random() * tenses.length)];
    const item = conjugateItem(level, tense, Math.floor(Math.random() * VERBS.length), shuffle([0, 1, 2, 3, 4, 5]).slice(0, 3));
    if (item && !seen.has(item.id)) return item;
  }
  return null;
}

/* ---------- Buchstabensalat (2026-12-26): Wort aus gemischten Buchstaben legen (A1–B1) ---------- */
const SCRAMBLE_LEVELS: Track[] = ["A1", "A2", "B1"];
const scrambleWord = (de: string) => /^(?:(der|die|das) )?([A-Za-zÄÖÜäöüß]{4,11})$/.exec(de);
function scrambleItem(level: Track, idx: number, seed: number): PoolItem | null {
  const row = (VOCAB[level] ?? [])[idx];
  const m = row && SCRAMBLE_LEVELS.includes(level) ? scrambleWord(row[0]) : null;
  if (!m) return null;
  const word = m[2];
  // feste Mischung aus dem Seed, nie die richtige Reihenfolge
  const letters = word.toLowerCase().split("");
  let x = seed || 1;
  for (let i = letters.length - 1; i > 0; i--) {
    x = (x * 16807) % 2147483647;
    const j = x % (i + 1);
    [letters[i], letters[j]] = [letters[j], letters[i]];
  }
  if (letters.join("") === word.toLowerCase()) letters.push(letters.shift()!);
  return {
    id: `w-${level}-${idx}-${seed}`,
    level,
    kind: "scramble",
    topic: "Wortschatz",
    sentence: m[1] ?? "",
    hint: { es: row[1], de: row[2], en: row[2] },
    options: letters,
    answer: word,
    explanation: { es: `${row[0]} = ${row[1]}`, de: `${row[0]} = ${row[2]}`, en: `${row[0]} = ${row[2]}` },
    translation: { es: "", en: "" },
  };
}
function scrambleFromId(id: string) {
  const m = /^w-([A-Z0-9]+)-(\d+)-(\d+)$/.exec(id);
  return m ? scrambleItem(m[1] as Track, Number(m[2]), Number(m[3])) : null;
}
function randomScramble(level: Track, seen: Set<string>): PoolItem | null {
  if (!SCRAMBLE_LEVELS.includes(level)) return null;
  const ok = (VOCAB[level] ?? []).flatMap((r, i) => (scrambleWord(r[0]) ? [i] : []));
  for (let tries = 0; tries < 20 && ok.length; tries++) {
    const item = scrambleItem(level, ok[Math.floor(Math.random() * ok.length)], 1 + Math.floor(Math.random() * 9999));
    if (item && !seen.has(item.id.replace(/-\d+$/, "")) && !seen.has(item.id)) return item;
  }
  return null;
}

/* ---------- Satzhälften (2026-12-26): 4 Satzanfänge mit dem passenden Ende verbinden ---------- */
const HALVES = 4;
type Sent = { de: string; es: string; en: string };
const SENTENCES = new Map<Track, Sent[]>();
function sentencesOf(level: Track): Sent[] {
  if (!SENTENCES.has(level)) {
    const seenDe = new Set<string>();
    const list: Sent[] = [];
    for (const p of ALL) {
      if (p.level !== level || !["dictation", "order", "gap"].includes(p.kind) || typeof p.sentence !== "string") continue;
      // Lückensätze enthalten oft Hinweise in Klammern, z. B. "(un)" oder "(cumplir: halten)"
      const de = (p.kind === "gap" ? p.sentence.replace("___", p.answer) : p.answer).replace(/\s*\([^)]*\)/g, "").replace(/\s+([.,!?])/g, "$1").trim();
      const n = de.split(/\s+/).length;
      if (de.includes("___") || de.includes("\n") || /[.?!:;–]\s/.test(de) || n < 5 || n > 14 || seenDe.has(de)) continue;
      seenDe.add(de);
      list.push({ de, es: p.translation.es, en: p.translation.en });
    }
    SENTENCES.set(level, list);
  }
  return SENTENCES.get(level)!;
}
function splitSentence(de: string): [string, string] {
  const w = de.split(/\s+/);
  const comma = w.findIndex((x, i) => i >= 1 && i <= w.length - 3 && x.endsWith(","));
  const k = comma >= 0 ? comma + 1 : Math.ceil(w.length / 2);
  return [w.slice(0, k).join(" "), w.slice(k).join(" ")];
}
function halvesItem(level: Track, idx: number[]): PoolItem | null {
  const list = sentencesOf(level);
  if (idx.length !== HALVES || new Set(idx).size !== HALVES || idx.some((i) => !list[i])) return null;
  const rows = idx.map((i) => ({ ...list[i], parts: splitSentence(list[i].de) }));
  if (new Set(rows.map((r) => r.parts[0])).size !== HALVES || new Set(rows.map((r) => r.parts[1])).size !== HALVES) return null;
  const show = (l: "es" | "en" | "de") => rows.map((r) => (l === "de" || !r[l] ? r.de : `${r.de} (${r[l]})`)).join(" · ");
  return {
    id: `h-${level}-${idx.join(".")}`,
    level,
    kind: "halves",
    topic: "Satzbau",
    sentence: "",
    options: [...rows.map((r) => r.parts[0])].sort((a, b) => a.localeCompare(b, "de")),
    answer: rows.map((r) => r.parts[0]).join(MATCH_SEP),
    pairs: rows.map((r) => ({ de: r.parts[0], es: r.parts[1], en: r.parts[1] })),
    explanation: { es: show("es"), de: show("de"), en: show("en") },
    translation: { es: "", en: "" },
  };
}
function halvesFromId(id: string) {
  const m = /^h-([A-Z0-9-]+?)-([\d.]+)$/.exec(id);
  return m ? halvesItem(m[1] as Track, m[2].split(".").map(Number)) : null;
}
function randomHalves(level: Track, seen: Set<string>): PoolItem | null {
  const n = sentencesOf(level).length;
  if (n < HALVES * 2) return null;
  for (let tries = 0; tries < 20; tries++) {
    const item = halvesItem(level, shuffle([...Array(n).keys()]).slice(0, HALVES));
    if (item && !seen.has(item.id) && item.answer.split(MATCH_SEP).join() !== (item.options ?? []).join()) return item;
  }
  return null;
}

type Locale = "es" | "de" | "en";

export function localize(p: PoolItem, locale: Locale, instructions: Record<Exercise["kind"] | "listening" | "pictureWord" | "pictureType", string>): Exercise {
  const text = p.passage ? TEXTS[p.passage] : undefined;
  return {
    id: p.id,
    level: p.level,
    kind: p.kind,
    topic: p.topic,
    instruction: text?.listen
      ? instructions.listening
      : p.kind === "picture"
        ? instructions[({ w: "picture", b: "pictureWord", t: "pictureType" } as const)[pictureMode(p.id)]]
        : instructions[p.kind],
    sentence: typeof p.sentence === "string" ? p.sentence : p.sentence[locale],
    hint: typeof p.hint === "object" ? p.hint[locale] : (p.hint ?? ""),
    options: p.options ?? [],
    answer: p.answer,
    alternatives: p.alternatives ?? [],
    explanation: p.explanation[locale],
    translation: locale === "de" ? "" : p.translation[locale],
    ...(p.pairs ? { right: p.pairs.map((x) => x[locale === "de" ? "en" : locale]) } : {}),
    ...(p.cats ? { right: p.cats.map((c) => c[locale]) } : {}),
    ...(p.image ? { image: p.image } : {}),
    ...(p.pictures ? { pictures: p.pictures } : {}),
    ...(text && p.passage ? { passage: { id: p.passage, title: text.title, text: text.text, ...(text.listen ? { listen: true } : {}) } } : {}),
  };
}

/** Rundengröße: A1–B2 länger (Monica 2026-12-26: mehr Übungen pro Runde), sonst 8. */
export function roundSizeFor(level: Track) {
  return (["A1", "A2", "B1", "B2"] as Track[]).includes(level) ? ROUND_SIZE : 8;
}

/**
 * Zieht eine Runde, ohne KI und ohne laufende Kosten. Jede Runde ist anders gemischt:
 * - 2 Sonderübungen aus Zuordnen, Artikel-Blitz (A1–A2) und Kategorien sortieren
 * - meist eine Bildübung (A1–B1)
 * - in etwa jeder zweiten Runde ein Lese- oder Hörtext mit 2 Fragen (C1/C2 immer)
 * - 2 aus dem Regel-Generator (A1–B2)
 * - Rest handgeschrieben, zuerst möglichst viele verschiedene Übungsarten (Dialog, Fehler, Diktat, Satzbau …)
 * Gleiche Übungsarten stehen nicht direkt hintereinander; der Text steht an zufälliger Stelle.
 */
export function drawRound(level: Track, seen: Set<string>, size?: number): PoolItem[] {
  const n = size ?? roundSizeFor(level);
  const templates = templatesOf(level);
  const longLevel = ["C1", "C2"].includes(level);
  const reading = longLevel || Math.random() < 0.55 ? drawReading(level, seen) : [];
  const specials = pickSpecials(level, seen, n >= 10 ? 3 : n >= 8 ? 2 : 1);
  const pic = Math.random() < 0.75 ? randomPicture(level, seen) : null;
  const genWanted = templates.length ? (n >= 8 ? 2 : 1) : 0;
  const fixed = reading.length + specials.length + (pic ? 1 : 0);
  const gen: PoolItem[] = [];
  const ids = new Set<string>();
  for (let tries = 0; gen.length < Math.min(genWanted, n - fixed) && tries < 40; tries++) {
    const g = generate(templates[(gen.length + tries) % templates.length]);
    if (seen.has(g.id) || ids.has(g.id)) continue;
    ids.add(g.id);
    gen.push(g);
  }
  const hand = drawHand(level, seen, Math.max(n - fixed - gen.length, 0), new Set(gen.map((g) => g.kind)));
  const head = [...hand, ...gen, ...specials, ...(pic ? [pic] : [])];
  // reicht der Vorrat nicht, mit Generator auffüllen
  for (let tries = 0; head.length + reading.length < n && templates.length && tries < n * 20; tries++) {
    const g = generate(templates[tries % templates.length]);
    if (seen.has(g.id) || ids.has(g.id)) continue;
    ids.add(g.id);
    head.push(g);
  }
  const mixed = spreadKinds(shuffle(head));
  if (!reading.length) return mixed;
  // Text-Fragen bleiben zusammen, aber nicht immer am Ende
  const at = mixed.length < 3 ? mixed.length : 2 + Math.floor(Math.random() * (mixed.length - 1));
  return [...mixed.slice(0, at), ...reading, ...mixed.slice(at)];
}

/** Ordnet so, dass möglichst nie zwei gleiche Übungsarten direkt aufeinander folgen. */
function spreadKinds(items: PoolItem[]): PoolItem[] {
  const rest = [...items];
  // erste Übung zufällig, damit nicht jede Runde gleich beginnt
  const out: PoolItem[] = rest.length ? rest.splice(Math.floor(Math.random() * rest.length), 1) : [];
  while (rest.length) {
    const prev = out[out.length - 1]?.kind;
    // die Art mit den meisten verbleibenden Übungen zuerst, damit am Ende keine Häufung bleibt
    const counts = new Map<string, number>();
    for (const p of rest) counts.set(p.kind, (counts.get(p.kind) ?? 0) + 1);
    let best = -1;
    for (let i = 0; i < rest.length; i++) {
      if (rest[i].kind === prev) continue;
      if (best < 0 || counts.get(rest[i].kind)! > counts.get(rest[best].kind)!) best = i;
    }
    out.push(rest.splice(best < 0 ? 0 : best, 1)[0]);
  }
  return out;
}

function pickSpecials(level: Track, seen: Set<string>, count: number): PoolItem[] {
  const out: PoolItem[] = [];
  for (const make of shuffle([randomMatch, randomArticle, randomSort, randomConjugate, randomScramble, randomHalves, randomNumbers, randomCases, randomOpposites])) {
    if (out.length >= count) break;
    const item = make(level, seen);
    if (item) out.push(item);
  }
  return out;
}

const STORY_KINDS: string[] = ["dialog", "transform", "build"];

function drawHand(level: Track, seen: Set<string>, size: number, avoid = new Set<string>()): PoolItem[] {
  const fresh = ALL.filter((p) => p.level === level && p.kind !== "reading" && !seen.has(p.id));
  shuffle(fresh);
  const picked: PoolItem[] = [];
  const topics = new Set<string>();
  const kinds = new Set<string>(avoid);
  // Dialog, Umformen oder Wortbildung: pro Runde eine davon, solange der Vorrat reicht
  const special = fresh.find((p) => STORY_KINDS.includes(p.kind));
  if (special && size > 0) {
    picked.push(special);
    kinds.add(special.kind);
    topics.add(special.topic);
  }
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
