import { NextResponse, after } from "next/server";
import { notifyProposalAnswer, proposalAnswerBody } from "@/lib/notify";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Schüler nimmt eine von Monica/Dominic vorgeschlagene neue Zeit an oder lehnt sie ab. */
export async function POST(req: Request) {
  const { id, accept } = (await req.json().catch(() => ({}))) as { id?: string; accept?: boolean };
  if (!id || typeof accept !== "boolean") return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "login" }, { status: 401 });
  const { data: b } = await supabase.from("bookings").select("teacher").eq("id", id).maybeSingle();
  const { data: to, error } = await supabase.rpc("answer_proposal", { p_id: id, p_accept: accept });
  if (error) {
    const code = ["taken", "too_late", "no_proposal", "not_found"].find((e) => error.message.includes(e)) ?? "failed";
    return NextResponse.json({ error: code }, { status: 409 });
  }
  // Antwort steht auch im Chat, damit Monica/Dominic den Verlauf sehen
  const body = await proposalAnswerBody(user.id, accept, to as string);
  await supabase.from("messages").insert({ student_id: user.id, from_admin: false, sender_id: user.id, body, teacher: b?.teacher ?? "monica" });
  after(() => notifyProposalAnswer(id, accept, to as string));
  return NextResponse.json({ ok: true, startsAt: accept ? to : null });
}
