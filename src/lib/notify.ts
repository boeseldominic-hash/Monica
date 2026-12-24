import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendEmail } from "@/lib/email/send";
import * as T from "@/lib/email/templates";

/**
 * Benachrichtigungen per E-Mail. Alle Funktionen schlucken Fehler: eine Buchung oder Nachricht
 * darf nie an einer E-Mail scheitern. Aufruf am besten über after() aus next/server.
 */

type Teacher = "monica" | "dominic";
type Person = { email: string | null; name: string; locale: T.Locale; tz: string; notify: boolean };

const TEACHER_NAME: Record<Teacher, string> = { monica: "Monica", dominic: "Dominic" };
const db = () => createAdminClient();

async function teacher(t: Teacher): Promise<Person> {
  const d = db();
  const { data: set } = d ? await d.from("teacher_settings").select("timezone").eq("teacher", t).maybeSingle() : { data: null };
  let email = t === "monica" ? process.env.MONICA_EMAIL ?? null : process.env.DOMINIC_EMAIL ?? null;
  if (!email && t === "monica" && d) {
    const { data } = await d.from("profiles").select("email").eq("role", "admin").order("created_at").limit(1).maybeSingle();
    email = (data?.email as string | null) ?? null;
  }
  const locale = T.asLocale(t === "monica" ? process.env.MONICA_EMAIL_LOCALE ?? "es" : process.env.DOMINIC_EMAIL_LOCALE ?? "de");
  return { email, name: TEACHER_NAME[t], locale, tz: (set?.timezone as string) || "America/Mexico_City", notify: true };
}

async function student(id: string): Promise<Person> {
  const d = db();
  const { data } = d
    ? await d.from("profiles").select("email, full_name, preferred_locale, timezone, email_notifications").eq("id", id).maybeSingle()
    : { data: null };
  return {
    email: (data?.email as string | null) ?? null,
    name: (data?.full_name as string | null) || (data?.email as string | null)?.split("@")[0] || "?",
    locale: T.asLocale(data?.preferred_locale as string | null),
    tz: (data?.timezone as string | null) || "America/Mexico_City",
    notify: data?.email_notifications !== false,
  };
}

async function deliver(to: Person, mail: { subject: string; html: string; text: string }) {
  if (!to.email || !to.notify) return;
  await sendEmail({ to: to.email, ...mail });
}

const safe = async (label: string, fn: () => Promise<void>) => {
  try {
    await fn();
  } catch (e) {
    console.error(`[Benachrichtigung] ${label}`, e);
  }
};

/** Neue Anfrage (einzelne Stunde oder Paket) → Monica bzw. Dominic. */
export const notifyBookingRequested = (ids: string[]) =>
  safe("Anfrage", async () => {
    const d = db();
    if (!d || !ids.length) return;
    const { data } = await d.from("bookings").select("student_id, teacher, kind, starts_at, note, packages(size)").in("id", ids).order("starts_at");
    if (!data?.length) return;
    const first = data[0];
    const tch = await teacher(first.teacher as Teacher);
    const st = await student(first.student_id as string);
    const pack = first.packages as unknown as { size: number } | null;
    await deliver(tch, T.bookingRequested(tch.locale, { student: st.name, kind: first.kind as string, startsAt: data.map((b) => b.starts_at as string), tz: tch.tz, note: (first.note as string | null) ?? null, packSize: pack?.size ?? null }));
  });

/** Anfrage eines Pakets: alle Stunden des Pakets in einer E-Mail. */
export const notifyPackageRequested = (packageId: string) =>
  safe("Paket", async () => {
    const d = db();
    if (!d) return;
    const { data } = await d.from("bookings").select("id").eq("package_id", packageId);
    await notifyBookingRequested((data ?? []).map((b) => b.id as string));
  });

/** Monica/Dominic hat bestätigt, abgelehnt oder abgesagt → Schüler. */
export const notifyStatus = (bookingId: string, status: "confirmed" | "declined" | "cancelled") =>
  safe("Status", async () => {
    const d = db();
    if (!d) return;
    const { data: b } = await d.from("bookings").select("student_id, teacher, kind, starts_at, paid, paid_with_credit, package_id").eq("id", bookingId).maybeSingle();
    if (!b) return;
    const { data: set } = await d.from("teacher_settings").select("meet_link").eq("teacher", b.teacher).maybeSingle();
    const st = await student(b.student_id as string);
    const payNow = Boolean(process.env.STRIPE_SECRET_KEY || process.env.PAYPAL_ME) && !b.paid && !b.paid_with_credit;
    await deliver(st, T.bookingStatus(st.locale, { status, kind: b.kind as string, startsAt: b.starts_at as string, tz: st.tz, meetLink: (set?.meet_link as string | null) ?? null, teacher: TEACHER_NAME[b.teacher as Teacher], payNow }));
  });

/** Schüler hat abgesagt → Monica bzw. Dominic. */
export const notifyStudentCancelled = (bookingId: string) =>
  safe("Absage", async () => {
    const d = db();
    if (!d) return;
    const { data: b } = await d.from("bookings").select("student_id, teacher, kind, starts_at").eq("id", bookingId).maybeSingle();
    if (!b) return;
    const tch = await teacher(b.teacher as Teacher);
    const st = await student(b.student_id as string);
    await deliver(tch, T.studentCancelled(tch.locale, { student: st.name, kind: b.kind as string, startsAt: b.starts_at as string, tz: tch.tz }));
  });

/** Neue Chat-Nachricht. Höchstens eine E-Mail pro Gespräch und Richtung alle 30 Minuten. */
export const notifyMessage = (studentId: string, fromAdmin: boolean, body: string, who: Teacher = "monica") =>
  safe("Nachricht", async () => {
    const d = db();
    if (!d) return;
    const since = new Date(Date.now() - 30 * 60_000).toISOString();
    const { count } = await d.from("messages").select("id", { count: "exact", head: true }).eq("student_id", studentId).eq("teacher", who).eq("from_admin", fromAdmin).gte("created_at", since);
    if ((count ?? 0) > 1) return; // die gerade gesendete zählt mit
    const st = await student(studentId);
    if (fromAdmin) await deliver(st, T.newMessage(st.locale, { from: who === "dominic" ? "Dominic" : "Monica", body, toAdmin: false, teacher: who }));
    else {
      // Nachrichten an Dominic gehen an DOMINIC_EMAIL, er antwortet über Monicas Panel
      const m = await teacher(who);
      await deliver(m, T.newMessage(m.locale, { from: st.name, body, toAdmin: true, studentId, teacher: who }));
    }
  });

/**
 * Monica/Dominic hat abgesagt, verschoben oder eine neue Zeit vorgeschlagen: kurze Nachricht im Chat
 * (in der Sprache des Schülers) plus E-Mail. Gibt den Chat-Text zurück.
 */
export async function announceChange(o: {
  bookingId: string; type: T.ChangeKind; from: string; to?: string | null; note: string | null; senderId: string; credit: boolean;
}): Promise<string | null> {
  const d = db();
  if (!d) return null;
  const { data: b } = await d.from("bookings").select("student_id, teacher, kind").eq("id", o.bookingId).maybeSingle();
  if (!b) return null;
  const st = await student(b.student_id as string);
  const base = { type: o.type, kind: b.kind as string, from: o.from, to: o.to ?? null, tz: st.tz, credit: o.credit };
  const text = T.changeText(st.locale, base);
  const body = (o.note ? `${text}\n\n${o.note}` : text).slice(0, 2000);
  await d.from("messages").insert({ student_id: b.student_id, from_admin: true, sender_id: o.senderId, body, teacher: b.teacher });
  await safe("Änderung", () => deliver(st, T.bookingChange(st.locale, { ...base, teacher: TEACHER_NAME[b.teacher as Teacher], note: o.note })));
  return body;
}

/** Text für den Chat, wenn der Schüler einen Vorschlag beantwortet (in seiner Sprache). */
export async function proposalAnswerBody(studentId: string, accept: boolean, to: string) {
  const st = await student(studentId);
  return T.proposalAnswerText(st.locale, { accept, to, tz: st.tz });
}

/** Schüler hat den Vorschlag angenommen oder abgelehnt → Monica bzw. Dominic. */
export const notifyProposalAnswer = (bookingId: string, accept: boolean, to: string) =>
  safe("Vorschlag", async () => {
    const d = db();
    if (!d) return;
    const { data: b } = await d.from("bookings").select("student_id, teacher, kind").eq("id", bookingId).maybeSingle();
    if (!b) return;
    const tch = await teacher(b.teacher as Teacher);
    const st = await student(b.student_id as string);
    await deliver(tch, T.proposalAnswered(tch.locale, { student: st.name, accept, kind: b.kind as string, to, tz: tch.tz }));
  });

/** Zahlung eingegangen → Monica. */
export const notifyPayment = (studentId: string, what: string, amount: number) =>
  safe("Zahlung", async () => {
    const m = await teacher("monica");
    const st = await student(studentId);
    await deliver(m, T.paymentReceived(m.locale, { student: st.name, what, amount }));
  });

/**
 * Erinnerungen für bestätigte Stunden in den nächsten 24 Stunden (Cron, stündlich).
 * Schüler und Lehrperson bekommen je eine E-Mail; reminder_sent_at verhindert doppelte.
 */
export async function sendReminders(): Promise<number> {
  const d = db();
  if (!d) return 0;
  const now = Date.now();
  const { data } = await d
    .from("bookings")
    .select("id, student_id, teacher, kind, starts_at")
    .eq("status", "confirmed")
    .is("reminder_sent_at", null)
    .gte("starts_at", new Date(now + 60 * 60_000).toISOString())
    .lte("starts_at", new Date(now + 24 * 3600_000).toISOString())
    .limit(200);
  const { data: sets } = await d.from("teacher_settings").select("teacher, meet_link");
  const meet = Object.fromEntries((sets ?? []).map((s) => [s.teacher, s.meet_link as string | null]));
  let n = 0;
  for (const b of data ?? []) {
    // zuerst markieren, damit ein paralleler Lauf nicht doppelt schickt
    const { data: claimed } = await d.from("bookings").update({ reminder_sent_at: new Date().toISOString() }).eq("id", b.id).is("reminder_sent_at", null).select("id");
    if (!claimed?.length) continue;
    const st = await student(b.student_id as string);
    const tch = await teacher(b.teacher as Teacher);
    const common = { kind: b.kind as string, startsAt: b.starts_at as string, meetLink: meet[b.teacher as string] ?? null };
    await safe("Erinnerung", () => deliver(st, T.reminder(st.locale, { ...common, tz: st.tz, withName: tch.name, toTeacher: false })));
    await safe("Erinnerung", () => deliver(tch, T.reminder(tch.locale, { ...common, tz: tch.tz, withName: st.name, toTeacher: true })));
    n++;
  }
  return n;
}

/**
 * Nach einer Zahlung: Hat diese Person gerade eine Empfehlungs-Belohnung ausgelöst (Datenbank-Trigger),
 * bekommt der Werber eine E-Mail. Nur Belohnungen der letzten 10 Minuten, damit nichts doppelt kommt.
 */
export const notifyReferralReward = (referredId: string) =>
  safe("Empfehlung", async () => {
    const d = db();
    if (!d) return;
    const since = new Date(Date.now() - 10 * 60_000).toISOString();
    const { data } = await d.from("referrals").select("referrer_id, rewarded_at").eq("referred_id", referredId).eq("status", "rewarded").gte("rewarded_at", since).maybeSingle();
    if (!data) return;
    const friend = await student(referredId);
    const ref = await student(data.referrer_id as string);
    await deliver(ref, T.referralReward(ref.locale, { friend: friend.name.split(" ")[0] }));
  });
