import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Empfehlungscode einlösen. Ergebnis: ok | invalid | self | already | not_new. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { code?: string };
  const code = body.code?.trim().toUpperCase() ?? "";
  if (!/^[A-Z0-9]{4,12}$/.test(code)) return NextResponse.json({ result: "invalid" });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true, result: "ok" });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const { data, error } = await supabase.rpc("claim_referral", { p_code: code });
  if (error) return NextResponse.json({ error: "failed" }, { status: 500 });
  const res = NextResponse.json({ result: data as string });
  if (data === "ok" || data === "already") res.cookies.delete("dcm_ref");
  return res;
}
