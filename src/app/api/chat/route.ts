import { NextResponse, after } from "next/server";
import { notifyMessage } from "@/lib/notify";
import { getViewer } from "@/lib/auth";
import { MAX_CHAT, toMessage } from "@/lib/chat";
import { loadThread } from "@/lib/chat-server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Nachrichten laden: Schüler ihr eigenes Gespräch, Monica das Gespräch mit ?student=… */
export async function GET(req: Request) {
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const student = viewer.role === "admin" ? new URL(req.url).searchParams.get("student") : viewer.id;
  if (!student) return NextResponse.json({ error: "invalid" }, { status: 400 });
  return NextResponse.json({ messages: await loadThread(student) });
}

/** Nachricht senden. Die Datenbank prüft, wer wem schreiben darf (RLS). */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { body?: string; student?: string };
  const body = (b.body ?? "").trim();
  if (!body || body.length > MAX_CHAT) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const admin = viewer.role === "admin";
  const student = admin ? b.student : viewer.id;
  if (!student) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .insert({ student_id: student, from_admin: admin, sender_id: viewer.id, body })
    .select("id, from_admin, body, created_at, read_at")
    .single();
  if (error || !data) return NextResponse.json({ error: "failed" }, { status: 403 });
  after(() => notifyMessage(student, admin, body));
  return NextResponse.json({ message: toMessage(data) });
}
