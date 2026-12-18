import { NextResponse, after } from "next/server";
import { notifyMessage } from "@/lib/notify";
import { getViewer } from "@/lib/auth";
import { MAX_CHAT, isChatTeacher, toMessage } from "@/lib/chat";
import { loadThread } from "@/lib/chat-server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Nachrichten laden: Schüler ihr eigenes Gespräch, Monica das Gespräch mit ?student=…; ?teacher=dominic für das Gespräch mit Dominic */
export async function GET(req: Request) {
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const q = new URL(req.url).searchParams;
  const student = viewer.role === "admin" ? q.get("student") : viewer.id;
  const teacher = q.get("teacher") ?? "monica";
  if (!student || !isChatTeacher(teacher)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  return NextResponse.json({ messages: await loadThread(student, teacher) });
}

/** Nachricht senden. Die Datenbank prüft, wer wem schreiben darf (RLS). */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { body?: string; student?: string; teacher?: string };
  const body = (b.body ?? "").trim();
  const teacher = b.teacher ?? "monica";
  if (!body || body.length > MAX_CHAT || !isChatTeacher(teacher)) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const admin = viewer.role === "admin";
  const student = admin ? b.student : viewer.id;
  if (!student) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("messages")
    .insert({ student_id: student, from_admin: admin, sender_id: viewer.id, body, teacher })
    .select("id, from_admin, body, created_at, read_at")
    .single();
  if (error || !data) return NextResponse.json({ error: "failed" }, { status: 403 });
  after(() => notifyMessage(student, admin, body, teacher));
  return NextResponse.json({ message: toMessage(data) });
}
