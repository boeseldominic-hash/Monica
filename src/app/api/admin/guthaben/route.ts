import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Monica: Stunden gutschreiben (z. B. Paket bar oder per Überweisung bezahlt). Pakete gelten 6 oder 12 Monate. */
export async function POST(req: Request) {
  const { access } = await checkAccess("admin");
  const db = createAdminClient();
  if (access !== "ok" || !db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { studentId, hours, months } = (await req.json().catch(() => ({}))) as { studentId?: string; hours?: number; months?: number };
  if (!studentId || !Number.isInteger(hours) || !hours || Math.abs(hours) > 50) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const until = months ? new Date(Date.now() + months * 30.5 * 86400_000).toISOString() : null;
  const { error } = await db.from("lesson_credits").insert({ student_id: studentId, delta: hours, reason: "manual", valid_until: hours > 0 ? until : null });
  return NextResponse.json({ ok: !error });
}
