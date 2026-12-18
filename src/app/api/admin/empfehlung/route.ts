import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Monica: Empfehlungsbelohnung zurücknehmen (z. B. nach Rückerstattung). */
export async function POST(req: Request) {
  const { access } = await checkAccess("admin");
  if (access !== "ok") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { referredId, reason } = (await req.json().catch(() => ({}))) as { referredId?: string; reason?: string };
  if (!referredId) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const supabase = await createClient();
  const { error } = await supabase.rpc("void_referral", { p_referred: referredId, p_reason: reason?.slice(0, 40) || "manual" });
  return NextResponse.json({ ok: !error });
}
