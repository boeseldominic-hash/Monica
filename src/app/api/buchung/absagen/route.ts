import { NextResponse, after } from "next/server";
import { notifyStudentCancelled } from "@/lib/notify";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Eigene Buchung absagen (bis 24 Stunden vorher). */
export async function POST(req: Request) {
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const supabase = await createClient();
  const { error } = await supabase.rpc("cancel_booking", { p_id: id });
  if (error) {
    const code = ["too_late", "not_active", "not_found"].find((e) => error.message.includes(e)) ?? "failed";
    return NextResponse.json({ error: code }, { status: 409 });
  }
  after(() => notifyStudentCancelled(id));
  return NextResponse.json({ ok: true });
}
