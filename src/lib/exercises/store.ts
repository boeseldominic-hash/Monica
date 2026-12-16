import "server-only";
import { createHash, randomUUID } from "node:crypto";
import type { Level } from "@/content/grammar";
import { createAdminClient } from "@/lib/supabase/admin";
import { fingerprintSource, type Exercise, type ExerciseContent } from "./types";

/** Höchstens so viele neue Übungen pro Person und Tag (schützt vor hohen API-Kosten). */
export const DAILY_LIMIT = 150;

export function fingerprint(level: Level, ex: ExerciseContent) {
  return createHash("sha256").update(fingerprintSource(level, ex)).digest("hex");
}

/** Letzte Sätze einer Person auf einem Niveau, damit Claude sie nicht wiederholt. */
export async function recentSentences(userId: string, level: Level, limit = 40): Promise<string[]> {
  const db = createAdminClient();
  if (!db) return [];
  const { data } = await db
    .from("exercises")
    .select("content")
    .eq("created_by", userId)
    .eq("level", level)
    .order("created_at", { ascending: false })
    .limit(limit);
  return (data ?? []).map((r) => {
    const c = r.content as ExerciseContent;
    return c.sentence ? `${c.sentence} → ${c.answer}` : c.answer;
  });
}

export async function createdToday(userId: string) {
  const db = createAdminClient();
  if (!db) return 0;
  const since = new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString();
  const { count } = await db
    .from("exercises")
    .select("id", { count: "exact", head: true })
    .eq("created_by", userId)
    .gte("created_at", since);
  return count ?? 0;
}

/** Speichert neue Übungen. Doppelte (gleicher Fingerabdruck) fallen weg. */
export async function saveExercises(opts: {
  userId: string | null;
  level: Level;
  locale: string;
  model: string;
  items: ExerciseContent[];
}): Promise<Exercise[]> {
  const db = createAdminClient();
  const rows = opts.items.map((c) => ({
    id: randomUUID(),
    level: opts.level,
    topic: c.topic,
    kind: c.kind,
    content: c,
    fingerprint: fingerprint(opts.level, c),
    locale: opts.locale,
    model: opts.model,
    created_by: opts.userId,
  }));
  if (!db || !opts.userId) {
    return rows.map((r) => ({ ...r.content, id: `gen-${r.id}`, level: opts.level }));
  }
  const { data, error } = await db
    .from("exercises")
    .upsert(rows, { onConflict: "fingerprint", ignoreDuplicates: true })
    .select("id, content");
  if (error) throw error;
  return (data ?? []).map((r) => ({ ...(r.content as ExerciseContent), id: r.id as string, level: opts.level }));
}
