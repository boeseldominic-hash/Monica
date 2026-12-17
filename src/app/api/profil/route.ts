import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];
const LOCALES = ["es", "de", "en"];

/** Eigenes Profil ändern: Name, Niveau, Sprache. Rolle und Zugang schützt die Datenbank (RLS). */
export async function PATCH(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { name?: string; level?: string | null; locale?: string };
  const name = (b.name ?? "").trim().slice(0, 80);
  const level = b.level && LEVELS.includes(b.level) ? b.level : null;
  if (!LOCALES.includes(b.locale ?? "")) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const { error } = await supabase.from("profiles").update({ full_name: name || null, level, preferred_locale: b.locale }).eq("id", user.id);
  return NextResponse.json(error ? { error: "failed" } : { ok: true }, { status: error ? 500 : 200 });
}
