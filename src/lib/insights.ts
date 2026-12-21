import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { TRACKS, type Track } from "@/lib/exercises/types";
import type { BookingKind } from "@/lib/booking/slots";

const TZ = "America/Mexico_City";
/** Monatspreise der Abos (USD), wie auf der Preisseite. */
/** goethe: je gebuchte Stufe */
const PRICE = { portal: 10, med: 5, tech: 5, jur: 5, goethe: 5 } as const;
type SubKey = keyof typeof PRICE;

export type Insights = {
  demo: boolean;
  /** Bezahlte Einzelbuchungen je Monat, älteste zuerst (6 Monate). */
  revenue: { month: string; usd: number }[];
  unpaid: number;
  subs: Record<SubKey, number> & { mrr: number };
  students: { total: number; new30: number };
  learners7: number;
  answered30: number;
  accuracy30: number | null;
  /** Gehaltene Stunden je Art (90 Tage, ohne Absagen). */
  byKind: Record<BookingKind, number>;
  cancelRate: number | null;
  trials: { total: number; converted: number };
  /** Gebuchte Stunden je Wochentag (Mo–So, Zeit in Mexiko), 90 Tage. */
  weekdays: number[];
  tracks: { track: Track; answered: number; accuracy: number }[];
  top: { name: string; points: number; answered: number }[];
};

const monthKey = (d: Date) => d.toLocaleDateString("en-CA", { timeZone: TZ }).slice(0, 7);
function lastMonths(n: number) {
  const now = new Date();
  return Array.from({ length: n }, (_, i) => monthKey(new Date(now.getFullYear(), now.getMonth() - (n - 1 - i), 15)));
}
const weekday = (iso: string) => {
  const w = new Date(iso).toLocaleDateString("en-US", { timeZone: TZ, weekday: "short" });
  return ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].indexOf(w);
};

type BRow = { student_id: string; kind: BookingKind; starts_at: string; status: string; price_usd: number | string; paid: boolean; paid_with_credit: boolean };
type PRow = { id: string; full_name: string | null; email: string | null; created_at: string; portal_access_until: string | null; module_access: Record<string, string> | null };
type ARow = { user_id: string; level: Track; correct: boolean; points: number; created_at: string };

/** Kennzahlen für Monicas Übersicht; ohne Datenbank Beispieldaten. */
export async function loadInsights(): Promise<Insights> {
  const db = createAdminClient();
  if (!db) return demoInsights();
  const now = Date.now();
  const day = 86400_000;
  const [{ data: b }, { data: p }, { data: a }] = await Promise.all([
    db.from("bookings").select("student_id, kind, starts_at, status, price_usd, paid, paid_with_credit").gte("starts_at", new Date(now - 200 * day).toISOString()).limit(20000),
    db.from("profiles").select("id, full_name, email, created_at, portal_access_until, module_access").eq("role", "student").limit(20000),
    db.from("attempts").select("user_id, level, correct, points, created_at").gte("created_at", new Date(now - 30 * day).toISOString()).limit(100000),
  ]);
  return computeInsights((b ?? []) as BRow[], (p ?? []) as PRow[], (a ?? []) as ARow[], now);
}

export function computeInsights(bookings: BRow[], profiles: PRow[], attempts: ARow[], now: number, demo = false): Insights {
  const day = 86400_000;
  const held = (s: string) => s === "confirmed" || s === "done" || s === "no_show";
  const months = lastMonths(6);
  const revenue = months.map((m) => ({
    month: m,
    usd: bookings.filter((x) => held(x.status) && x.paid && !x.paid_with_credit && monthKey(new Date(x.starts_at)) === m).reduce((s, x) => s + Number(x.price_usd), 0),
  }));
  const unpaid = bookings.filter((x) => held(x.status) && !x.paid && !x.paid_with_credit && Date.parse(x.starts_at) < now).reduce((s, x) => s + Number(x.price_usd), 0);

  const subs = { portal: 0, med: 0, tech: 0, jur: 0, goethe: 0, mrr: 0 };
  for (const pr of profiles) {
    if (pr.portal_access_until && Date.parse(pr.portal_access_until) > now) subs.portal++;
    for (const [k, until] of Object.entries(pr.module_access ?? {})) {
      if (!until || Date.parse(until) <= now) continue;
      if (k === "med" || k === "tech" || k === "jur") subs[k]++;
      else if (k.startsWith("goethe")) subs.goethe++; // Goethe: Zahl der gebuchten Stufen
    }
  }
  subs.mrr = (Object.keys(PRICE) as SubKey[]).reduce((s, k) => s + subs[k] * PRICE[k], 0);

  const recent = bookings.filter((x) => Date.parse(x.starts_at) > now - 90 * day && Date.parse(x.starts_at) < now + 30 * day);
  const byKind: Record<BookingKind, number> = { trial: 0, lesson: 0, native: 0 };
  const weekdays = [0, 0, 0, 0, 0, 0, 0];
  for (const x of recent) {
    if (!held(x.status)) continue;
    byKind[x.kind]++;
    weekdays[weekday(x.starts_at)]++;
  }
  const decided = recent.filter((x) => x.status !== "requested");
  const cancelled = decided.filter((x) => x.status === "cancelled" || x.status === "no_show").length;
  const trialStudents = new Set(bookings.filter((x) => x.kind === "trial" && held(x.status)).map((x) => x.student_id));
  const converted = [...trialStudents].filter((id) => bookings.some((x) => x.student_id === id && x.kind === "lesson" && held(x.status))).length;

  const answered30 = attempts.length;
  const correct30 = attempts.filter((x) => x.correct).length;
  const learners7 = new Set(attempts.filter((x) => Date.parse(x.created_at) > now - 7 * day).map((x) => x.user_id)).size;
  const tracks = TRACKS.map((track) => {
    const list = attempts.filter((x) => x.level === track);
    return { track, answered: list.length, accuracy: list.length ? list.filter((x) => x.correct).length / list.length : 0 };
  }).filter((t) => t.answered > 0);
  const names = new Map(profiles.map((pr) => [pr.id, pr.full_name || pr.email || "–"]));
  const perUser = new Map<string, { points: number; answered: number }>();
  for (const x of attempts) {
    const u = perUser.get(x.user_id) ?? { points: 0, answered: 0 };
    u.points += x.points;
    u.answered++;
    perUser.set(x.user_id, u);
  }
  const top = [...perUser].sort((x, y) => y[1].points - x[1].points).slice(0, 5).map(([id, u]) => ({ name: names.get(id) ?? "–", ...u }));

  return {
    demo,
    revenue,
    unpaid,
    subs,
    students: { total: profiles.length, new30: profiles.filter((pr) => Date.parse(pr.created_at) > now - 30 * day).length },
    learners7,
    answered30,
    accuracy30: answered30 ? correct30 / answered30 : null,
    byKind,
    cancelRate: decided.length ? cancelled / decided.length : null,
    trials: { total: trialStudents.size, converted },
    weekdays,
    tracks,
    top,
  };
}

/** Feste Beispieldaten für die Vorschau (deutlich als Beispiel gekennzeichnet). */
function demoInsights(): Insights {
  const now = Date.now();
  const day = 86400_000;
  // Kleiner, reproduzierbarer Zufall, damit die Vorschau immer gleich aussieht
  let seed = 7;
  const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const names = ["Ana", "Luis", "Sofía", "Carlos", "Valeria", "Diego", "Fernanda", "Jorge", "Camila", "Miguel", "Daniela", "Ricardo"];
  const profiles: PRow[] = names.map((n, i): PRow => ({
    id: `s${i}`,
    full_name: `${n} (Beispiel)`,
    email: null,
    created_at: new Date(now - (10 + i * 14) * day).toISOString(),
    portal_access_until: i < 8 ? new Date(now + 20 * day).toISOString() : null,
    module_access: i === 1 || i === 4 ? { goetheB1: new Date(now + 20 * day).toISOString() } : i === 2 ? { med: new Date(now + 20 * day).toISOString() } : ({} as Record<string, string>),
  }));
  const bookings: BRow[] = [];
  for (let d = 180; d > -14; d--) {
    const t = new Date(now - d * day);
    const w = t.getUTCDay();
    if (w === 0 || rnd() < 0.45 - (180 - d) / 900) continue;
    const kind: BookingKind = w === 6 ? "native" : rnd() < 0.15 ? "trial" : "lesson";
    const r = rnd();
    t.setUTCHours(15 + Math.floor(rnd() * 8), 0, 0, 0);
    bookings.push({
      student_id: `s${Math.floor(rnd() * names.length)}`,
      kind,
      starts_at: t.toISOString(),
      status: d < 0 ? (r < 0.3 ? "requested" : "confirmed") : r < 0.08 ? "cancelled" : r < 0.11 ? "no_show" : "done",
      price_usd: kind === "trial" ? 10 : kind === "native" ? 35 : 25,
      paid: d > 3 || r > 0.5,
      paid_with_credit: kind === "lesson" && r > 0.75,
    });
  }
  const levels: Track[] = ["A1", "A1", "A2", "A2", "A2", "B1", "B1", "B2", "C1", "G-B1", "MED"];
  const attempts: ARow[] = [];
  for (let i = 0; i < 1400; i++) {
    const u = Math.floor(rnd() * rnd() * 10);
    const level = levels[(u + Math.floor(rnd() * 2)) % levels.length];
    const correct = rnd() < 0.82 - levels.indexOf(level) * 0.025;
    attempts.push({ user_id: `s${u}`, level, correct, points: correct ? 10 : 0, created_at: new Date(now - rnd() * 30 * day).toISOString() });
  }
  return computeInsights(bookings, profiles, attempts, now, true);
}
