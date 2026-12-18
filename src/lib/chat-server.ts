import "server-only";
import { createClient } from "@/lib/supabase/server";
import { toMessage, type ChatMessage, type ChatTeacher, type InboxEntry } from "./chat";

/** Gespräch eines Schülers laden (RLS: nur eigenes, Monica alle) und die Nachrichten der Gegenseite als gelesen markieren. */
export async function loadThread(studentId: string, teacher: ChatTeacher = "monica"): Promise<ChatMessage[]> {
  const supabase = await createClient();
  const { data } = await supabase
    .from("messages")
    .select("id, from_admin, body, created_at, read_at")
    .eq("student_id", studentId)
    .eq("teacher", teacher)
    .order("created_at", { ascending: true })
    .limit(500);
  await supabase.rpc("mark_chat_read", { p_student: studentId, p_teacher: teacher });
  return (data ?? []).map(toMessage);
}

/** Monicas Postfach: alle Schüler mit Gespräch oder Buchung. */
export async function loadInbox(): Promise<InboxEntry[]> {
  const supabase = await createClient();
  const { data } = await supabase.rpc("chat_inbox");
  return ((data ?? []) as Record<string, unknown>[]).map((r) => ({
    studentId: r.student_id as string,
    teacher: r.teacher === "dominic" ? "dominic" : "monica",
    name: (r.full_name as string) ?? null,
    email: (r.email as string) ?? null,
    level: (r.level as string) ?? null,
    lastBody: (r.last_body as string) ?? null,
    lastAt: (r.last_at as string) ?? null,
    lastFromAdmin: (r.last_from_admin as boolean) ?? null,
    unread: Number(r.unread ?? 0),
    booked: Boolean(r.has_booking),
  }));
}

/** Reiter "Dominic" zeigen? (hat bei ihm gebucht oder ihm schon geschrieben) */
export async function canWriteDominic(studentId: string): Promise<boolean> {
  const supabase = await createClient();
  const [{ data }, { count }] = await Promise.all([
    supabase.rpc("has_dominic_booking", { p_student: studentId }),
    supabase.from("messages").select("id", { count: "exact", head: true }).eq("student_id", studentId).eq("teacher", "dominic"),
  ]);
  return Boolean(data) || Boolean(count);
}
