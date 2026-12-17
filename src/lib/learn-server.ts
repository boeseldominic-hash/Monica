import "server-only";
import { createClient } from "@/lib/supabase/server";
import type { SrsCard } from "@/lib/exercises/srs";

/** Lerntage eines Schülers: Zeitpunkte gelöster Übungen plus Tage mit Vokabel-Wiederholung. */
export async function loadActivity(userId: string): Promise<{ stamps: string[]; studyDays: string[] }> {
  const supabase = await createClient();
  const [a, d] = await Promise.all([
    supabase.from("attempts").select("created_at").eq("user_id", userId).order("created_at", { ascending: false }).limit(5000).returns<{ created_at: string }[]>(),
    supabase.from("study_days").select("day").eq("user_id", userId).order("day", { ascending: false }).limit(1000).returns<{ day: string }[]>(),
  ]);
  const studyDays = (d.data ?? []).map((r) => r.day);
  return { stamps: [...(a.data ?? []).map((r) => r.created_at), ...studyDays], studyDays };
}

/** Vokabelkarten des Schülers (Schlüssel = Wort klein geschrieben). */
export async function loadSrsCards(userId: string): Promise<Record<string, SrsCard>> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("vocab_cards")
    .select("word, box, due, right_count, wrong_count, last_at")
    .eq("user_id", userId)
    .limit(5000)
    .returns<{ word: string; box: number; due: string; right_count: number; wrong_count: number; last_at: string }[]>();
  return Object.fromEntries((data ?? []).map((r) => [r.word, { box: r.box, due: r.due, right: r.right_count, wrong: r.wrong_count, last: r.last_at }]));
}
