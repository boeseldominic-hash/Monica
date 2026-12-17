import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { poolItem } from "@/lib/exercises/pool";
import { isCorrect, moduleOf, PERFECT_BONUS, pointsFor } from "@/lib/exercises/types";

export const dynamic = "force-dynamic";

type Body = { results?: { id: string; answer: string }[]; locale?: string };

/** Speichert die Antworten einer Runde. Punkte werden hier auf dem Server neu berechnet. */
export async function POST(req: Request) {
  const { access, viewer } = await checkAccess("portal");
  const db = createAdminClient();
  if (access !== "ok" || !viewer || !db) return NextResponse.json({ stored: false });

  const body = (await req.json().catch(() => ({}))) as Body;
  const results = (body.results ?? []).filter((r) => typeof r.id === "string" && typeof r.answer === "string").slice(0, 20);

  const attempts = results.flatMap((r) => {
    const item = poolItem(r.id);
    if (!item) return [];
    const need = moduleOf(item.level);
    if (need !== "portal" && !viewer.modules.includes(need)) return [];
    const correct = isCorrect({ kind: item.kind, answer: item.answer, alternatives: item.alternatives ?? [] }, r.answer);
    return [{ user_id: viewer.id, exercise_id: item.id, level: item.level, answer: r.answer.slice(0, 300), correct, points: correct ? pointsFor(item.level) : 0 }];
  });
  if (attempts.length === 0) return NextResponse.json({ stored: false });
  if (attempts.every((a) => a.correct)) attempts[attempts.length - 1].points += PERFECT_BONUS;

  await db.from("attempts").upsert(attempts, { onConflict: "user_id,exercise_id", ignoreDuplicates: true });
  const { data: total } = await db.from("user_points").select("points").eq("user_id", viewer.id).maybeSingle();
  return NextResponse.json({ stored: true, earned: attempts.reduce((s, a) => s + a.points, 0), total: total?.points ?? 0 });
}
