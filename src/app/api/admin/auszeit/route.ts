import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

async function admin() {
  const { access } = await checkAccess("admin");
  const db = createAdminClient();
  return access === "ok" ? db : null;
}

/** Monica: Auszeit eintragen (ganze Tage oder Stunden). In dieser Zeit kann niemand buchen. */
export async function POST(req: Request) {
  const db = await admin();
  if (!db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as { teacher?: string; startsAt?: string; endsAt?: string; note?: string };
  const start = Date.parse(b.startsAt ?? ""), end = Date.parse(b.endsAt ?? "");
  if ((b.teacher !== "monica" && b.teacher !== "dominic") || Number.isNaN(start) || Number.isNaN(end) || end <= start || end - start > 366 * 86400_000)
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { data, error } = await db
    .from("time_off")
    .insert({ teacher: b.teacher, starts_at: new Date(start).toISOString(), ends_at: new Date(end).toISOString(), note: b.note?.slice(0, 200) || null })
    .select("id")
    .single();
  return NextResponse.json(error ? { error: "failed" } : { id: data.id }, { status: error ? 500 : 200 });
}

export async function DELETE(req: Request) {
  const db = await admin();
  if (!db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { error } = await db.from("time_off").delete().eq("id", id);
  return NextResponse.json({ ok: !error });
}
