import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEMO_AVAILABILITY, type Availability, type BookingKind, type BookingStatus, type Busy, type Teacher } from "./slots";

export type Booking = {
  id: string;
  studentId: string;
  studentName?: string | null;
  studentEmail?: string | null;
  studentLevel?: string | null;
  teacher: Teacher;
  kind: BookingKind;
  startsAt: string;
  minutes: number;
  status: BookingStatus;
  price: number;
  paid: boolean;
  paidWithCredit: boolean;
  note: string | null;
  packageId?: string | null;
  packSize?: number | null;
  meetLink?: string | null;
  /** Von Monica/Dominic vorgeschlagene neue Zeit, bis der Schüler antwortet */
  proposedStartsAt?: string | null;
};

type Row = {
  id: string; student_id: string; teacher: Teacher; kind: BookingKind; starts_at: string; minutes: number;
  status: BookingStatus; price_usd: number | string; paid: boolean; paid_with_credit: boolean; note: string | null; package_id?: string | null; proposed_starts_at?: string | null;
  packages?: { size: number } | null;
  profiles?: { full_name: string | null; email: string | null; level?: string | null } | null;
};

export const toBooking = (r: Row, meet?: Record<string, string | null>): Booking => ({
  id: r.id, studentId: r.student_id, teacher: r.teacher, kind: r.kind, startsAt: r.starts_at, minutes: r.minutes,
  status: r.status, price: Number(r.price_usd), paid: r.paid, paidWithCredit: r.paid_with_credit, note: r.note,
  packageId: r.package_id ?? null, packSize: r.packages?.size ?? null, proposedStartsAt: r.proposed_starts_at ?? null,
  studentName: r.profiles?.full_name ?? null, studentEmail: r.profiles?.email ?? null, studentLevel: r.profiles?.level ?? null,
  // Den Meet-Link sehen Schüler erst nach der Bestätigung.
  meetLink: r.status === "confirmed" ? meet?.[r.teacher] ?? null : null,
});

/** Wochenzeiten, Sperrtage und Einstellungen; ohne Datenbank die Startwerte. */
export async function loadAvailability(teacher: Teacher): Promise<Availability> {
  const db = createAdminClient();
  if (!db) return DEMO_AVAILABILITY[teacher];
  const [{ data: set }, { data: rules }, { data: blocked }] = await Promise.all([
    db.from("teacher_settings").select("timezone, lead_hours, horizon_days").eq("teacher", teacher).single(),
    db.from("availability_rules").select("weekday, start_time, end_time").eq("teacher", teacher).order("weekday").order("start_time"),
    db.from("blocked_days").select("day").eq("teacher", teacher).gte("day", new Date().toISOString().slice(0, 10)),
  ]);
  return {
    teacher,
    timezone: set?.timezone ?? "America/Mexico_City",
    leadHours: set?.lead_hours ?? 12,
    horizonDays: set?.horizon_days ?? 92,
    rules: (rules ?? []).map((r) => ({ weekday: r.weekday, start: String(r.start_time).slice(0, 5), end: String(r.end_time).slice(0, 5) })),
    blocked: (blocked ?? []).map((b) => b.day as string),
  };
}

/** Belegte Zeiten (ohne Personendaten). */
export async function loadBusy(teacher: Teacher, days: number): Promise<Busy[]> {
  const db = createAdminClient();
  if (!db) return [];
  const from = new Date();
  const to = new Date(from.getTime() + (days + 2) * 86400_000);
  const { data } = await db.rpc("busy_slots", { p_teacher: teacher, p_from: from.toISOString(), p_to: to.toISOString() });
  return ((data ?? []) as { starts_at: string; minutes: number }[]).map((b) => ({ startsAt: b.starts_at, minutes: b.minutes }));
}

export async function loadMeetLinks(): Promise<Record<string, string | null>> {
  const db = createAdminClient();
  if (!db) return {};
  const { data } = await db.from("teacher_settings").select("teacher, meet_link");
  return Object.fromEntries((data ?? []).map((s) => [s.teacher, s.meet_link]));
}

/** Buchungen eines Schülers und sein Guthaben. */
export async function loadStudentData(studentId: string) {
  const db = createAdminClient();
  if (!db) return { bookings: [] as Booking[], credits: 0 };
  const [{ data }, { data: credits }, meet] = await Promise.all([
    db.from("bookings").select("*, packages(size)").eq("student_id", studentId).order("starts_at", { ascending: false }).limit(100),
    db.from("lesson_credits").select("delta, valid_until").eq("student_id", studentId),
    loadMeetLinks(),
  ]);
  const now = Date.now();
  const balance = (credits ?? []).filter((c) => !c.valid_until || Date.parse(c.valid_until) > now).reduce((s, c) => s + c.delta, 0);
  return { bookings: ((data ?? []) as Row[]).map((r) => toBooking(r, meet)), credits: Math.max(0, balance) };
}

/** Alle Buchungen der nächsten und letzten Wochen für Monicas Übersicht. */
export async function loadAdminData() {
  const db = createAdminClient();
  if (!db) return null;
  // 400 Tage zurück, damit der Export ein ganzes Jahr enthält
  const since = new Date(Date.now() - 400 * 86400_000).toISOString();
  const [{ data }, monica, dominic, { data: settings }, { data: students }, { data: off }] = await Promise.all([
    db.from("bookings").select("*, packages(size), profiles:student_id(full_name, email, level)").gte("starts_at", since).order("starts_at"),
    loadAvailability("monica"),
    loadAvailability("dominic"),
    db.from("teacher_settings").select("teacher, meet_link"),
    db.from("profiles").select("id, full_name, email").eq("role", "student").order("created_at", { ascending: false }).limit(500),
    db.from("time_off").select("id, teacher, starts_at, ends_at, note").gte("ends_at", since).order("starts_at"),
  ]);
  const meet = Object.fromEntries((settings ?? []).map((s) => [s.teacher, s.meet_link as string | null]));
  return {
    bookings: ((data ?? []) as Row[]).map((r) => ({ ...toBooking(r, meet), meetLink: meet[r.teacher] ?? null })),
    availability: { monica, dominic },
    meet,
    students: (students ?? []) as { id: string; full_name: string | null; email: string | null }[],
    timeOff: (off ?? []).map((o) => ({ id: o.id as string, teacher: o.teacher as Teacher, startsAt: o.starts_at as string, endsAt: o.ends_at as string, note: o.note as string | null })),
  };
}
