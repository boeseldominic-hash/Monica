import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Rule, Teacher } from "@/lib/booking/slots";

export const dynamic = "force-dynamic";

const TIME = /^([01]\d|2[0-3]):[0-5]\d$/;
const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Monica: Wochenzeiten, Sperrtage und Meet-Link einer Lehrperson speichern. */
export async function PUT(req: Request) {
  const { access } = await checkAccess("admin");
  const db = createAdminClient();
  if (access !== "ok" || !db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const body = (await req.json().catch(() => ({}))) as { teacher?: Teacher; rules?: Rule[]; blocked?: string[]; meetLink?: string };
  const teacher = body.teacher;
  if (teacher !== "monica" && teacher !== "dominic") return NextResponse.json({ error: "invalid" }, { status: 400 });
  const rules = (body.rules ?? []).filter((r) => r.weekday >= 0 && r.weekday <= 6 && TIME.test(r.start) && TIME.test(r.end) && r.end > r.start);
  const blocked = [...new Set((body.blocked ?? []).filter((d) => DAY.test(d)))];
  const meet = body.meetLink?.trim() ?? "";
  if (meet && !/^https:\/\/meet\.google\.com\/[\w-]+$/.test(meet)) return NextResponse.json({ error: "meet" }, { status: 400 });

  await db.from("availability_rules").delete().eq("teacher", teacher);
  if (rules.length) await db.from("availability_rules").insert(rules.map((r) => ({ teacher, weekday: r.weekday, start_time: r.start, end_time: r.end })));
  await db.from("blocked_days").delete().eq("teacher", teacher);
  if (blocked.length) await db.from("blocked_days").insert(blocked.map((day) => ({ teacher, day })));
  const { error } = await db.from("teacher_settings").update({ meet_link: meet || null }).eq("teacher", teacher);
  return NextResponse.json({ ok: !error });
}
