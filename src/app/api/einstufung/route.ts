import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Ergebnis des Einstufungstests ins eigene Profil schreiben. Ohne Anmeldung passiert nichts. */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { level?: string };
  if (!b.level || !LEVELS.includes(b.level)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ anonymous: true });
  const { error } = await supabase.from("profiles").update({ level: b.level }).eq("id", user.id);
  return NextResponse.json(error ? { error: "failed" } : { ok: true }, { status: error ? 500 : 200 });
}
