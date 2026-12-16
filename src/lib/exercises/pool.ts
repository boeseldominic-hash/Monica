import "server-only";
import { BANK, type PoolItem } from "@/content/exercise-bank";
import type { Level } from "@/content/grammar";
import a1 from "@/content/pool/a1.json";
import a2 from "@/content/pool/a2.json";
import b1 from "@/content/pool/b1.json";
import b2 from "@/content/pool/b2.json";
import c1 from "@/content/pool/c1.json";
import c2 from "@/content/pool/c2.json";
import { ROUND_SIZE, type Exercise } from "./types";
import { fromId, generate, templatesFor } from "@/lib/generator/templates";

/**
 * Übungsvorrat: handgeschriebene Beispiele + einmalig erzeugte Übungen (src/content/pool/*.json).
 * Runden werden nur hieraus gezogen, ohne KI-Aufruf und ohne laufende Kosten.
 */
const GENERATED = [a1, a2, b1, b2, c1, c2].flat() as PoolItem[];
const ALL: PoolItem[] = [...BANK.map((b) => ({ ...b, id: `bank-${b.id}` })), ...GENERATED];
const BY_ID = new Map(ALL.map((p) => [p.id, p]));

export function poolSize(level: Level) {
  return templatesFor(level).length ? Infinity : ALL.filter((p) => p.level === level).length;
}

export function poolItem(id: string) {
  return BY_ID.get(id) ?? (id.startsWith("g-") ? fromId(id) : null);
}

type Locale = "es" | "de" | "en";

export function localize(p: PoolItem, locale: Locale, instructions: Record<Exercise["kind"], string>): Exercise {
  return {
    id: p.id,
    level: p.level,
    kind: p.kind,
    topic: p.topic,
    instruction: instructions[p.kind],
    sentence: p.sentence,
    hint: p.hint ?? "",
    options: p.options ?? [],
    answer: p.answer,
    alternatives: p.alternatives ?? [],
    explanation: p.explanation[locale],
    translation: locale === "de" ? "" : p.translation[locale],
  };
}

/**
 * Zieht eine Runde: etwa die Hälfte handgeschriebene Übungen (solange vorhanden),
 * der Rest kommt frisch aus dem Regel-Generator (A1 bis B2, unbegrenzt).
 */
export function drawRound(level: Level, seen: Set<string>, size = ROUND_SIZE): PoolItem[] {
  const templates = templatesFor(level);
  const handCount = templates.length ? Math.ceil(size / 2) : size;
  const hand = drawHand(level, seen, handCount);
  const out = [...hand];
  const ids = new Set(out.map((p) => p.id));
  for (let tries = 0; out.length < size && templates.length && tries < size * 20; tries++) {
    const t = templates[(out.length + tries) % templates.length];
    const g = generate(t);
    if (seen.has(g.id) || ids.has(g.id)) continue;
    ids.add(g.id);
    out.push(g);
  }
  return shuffle(out);
}

function drawHand(level: Level, seen: Set<string>, size: number): PoolItem[] {
  const fresh = ALL.filter((p) => p.level === level && !seen.has(p.id));
  shuffle(fresh);
  const picked: PoolItem[] = [];
  const topics = new Set<string>();
  // erst verschiedene Themen, dann auffüllen
  for (const p of fresh) {
    if (picked.length >= size) break;
    if (!topics.has(p.topic)) {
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
