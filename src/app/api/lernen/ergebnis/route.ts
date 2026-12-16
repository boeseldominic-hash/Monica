import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { isCorrect, PERFECT_BONUS, pointsFor, type ExerciseContent } from "@/lib/exercises/types";
import type { Level } from "@/content/grammar";

export const dynamic = "force-dynamic";

type Body = { results?: { id: string; answer: string }[] };

/** Speichert die Antworten einer Runde. Punkte werden hier auf dem Server neu berechnet. */
export async function POST(req: Request) {
  const { access, viewer } = await checkAccess("portal");
  const db = createAdminClient();
  if (access !== "ok" || !viewer || !db) return NextResponse.json({ stored: false });

  const body = (await req.json().catch(() => ({}))) as Body;
  const results = (body.results ?? []).filter((r) => typeof r.id === "string" && typeof r.answer === "string").slice(0, 20);
  if (results.length === 0) return NextResponse.json({ stored: false });

  const { data: rows } = await db
    .from("exercises")
    .select("id, level, content")
    .eq("created_by", viewer.id)
    .in("id", results.map((r) => r.id));
  const byId = new Map((rows ?? []).map((r) => [r.id as string, r]));

  const attempts = results.flatMap((r) => {
    const row = byId.get(r.id);
    if (!row) return [];
    const correct = isCorrect(row.content as ExerciseContent, r.answer);
    return [{ user_id: viewer.id, exercise_id: r.id, answer: r.answer.slice(0, 300), correct, points: correct ? pointsFor(row.level as Level) : 0 }];
  });
  if (attempts.length > 0 && attempts.every((a) => a.correct)) attempts[attempts.length - 1].points += PERFECT_BONUS;

  await db.from("attempts").upsert(attempts, { onConflict: "user_id,exercise_id", ignoreDuplicates: true });
  const { data: total } = await db.from("user_points").select("points").eq("user_id", viewer.id).maybeSingle();
  return NextResponse.json({ stored: true, earned: attempts.reduce((s, a) => s + a.points, 0), total: total?.points ?? 0 });
}
