/**
 * Freie Termine berechnen (ohne Bibliothek, läuft im Browser und auf dem Server).
 * Wochenzeiten gelten in der Zeitzone der Lehrperson; Ergebnis sind UTC-Zeitpunkte (ISO).
 */

export type Teacher = "monica" | "dominic";
export type BookingKind = "trial" | "lesson" | "native";
export type BookingStatus = "requested" | "confirmed" | "declined" | "cancelled" | "done" | "no_show";

export type Rule = { weekday: number; start: string; end: string }; // "09:00"
export type Availability = {
  teacher: Teacher;
  timezone: string;
  leadHours: number;
  horizonDays: number;
  rules: Rule[];
  blocked: string[]; // "2026-12-24"
};
export type Busy = { startsAt: string; minutes: number };

export const KIND: Record<BookingKind, { teacher: Teacher; minutes: number; price: number }> = {
  trial: { teacher: "monica", minutes: 30, price: 10 },
  lesson: { teacher: "monica", minutes: 60, price: 25 },
  native: { teacher: "dominic", minutes: 60, price: 35 },
};

/** Raster, in dem Termine beginnen können. */
export const STEP_MINUTES = 30;

const pad = (n: number) => String(n).padStart(2, "0");

/** Versatz der Zeitzone zu UTC in Minuten für einen Zeitpunkt (z. B. -360 für Mexiko-Stadt). */
export function tzOffset(date: Date, timeZone: string): number {
  const parts = new Intl.DateTimeFormat("en-US", {
    timeZone, hourCycle: "h23", year: "numeric", month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", second: "2-digit",
  }).formatToParts(date);
  const get = (t: string) => Number(parts.find((p) => p.type === t)?.value);
  const asUtc = Date.UTC(get("year"), get("month") - 1, get("day"), get("hour"), get("minute"), get("second"));
  return Math.round((asUtc - date.getTime()) / 60000);
}

/** Ortszeit (Datum + Minuten seit Mitternacht) in der Zeitzone → UTC-Date. */
export function zonedToUtc(day: string, minutes: number, timeZone: string): Date {
  const [y, m, d] = day.split("-").map(Number);
  const guess = new Date(Date.UTC(y, m - 1, d, 0, minutes));
  const off1 = tzOffset(guess, timeZone);
  const first = new Date(guess.getTime() - off1 * 60000);
  const off2 = tzOffset(first, timeZone);
  return off1 === off2 ? first : new Date(guess.getTime() - off2 * 60000);
}

/** Kalendertag (YYYY-MM-DD) eines Zeitpunkts in der Zeitzone. */
export function dayIn(date: Date, timeZone: string): string {
  return new Intl.DateTimeFormat("en-CA", { timeZone, year: "numeric", month: "2-digit", day: "2-digit" }).format(date);
}

const toMin = (hhmm: string) => {
  const [h, m] = hhmm.split(":").map(Number);
  return h * 60 + m;
};

function addDays(day: string, n: number): string {
  const [y, m, d] = day.split("-").map(Number);
  const dt = new Date(Date.UTC(y, m - 1, d + n));
  return `${dt.getUTCFullYear()}-${pad(dt.getUTCMonth() + 1)}-${pad(dt.getUTCDate())}`;
}

const weekdayOf = (day: string) => {
  const [y, m, d] = day.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
};

/** Alle freien Anfangszeiten für eine Stundenart, aufsteigend. */
export function freeSlots(av: Availability, busy: Busy[], minutes: number, now = new Date()): string[] {
  const earliest = now.getTime() + av.leadHours * 3600_000;
  const latest = now.getTime() + av.horizonDays * 86400_000;
  const taken = busy.map((b) => [Date.parse(b.startsAt), Date.parse(b.startsAt) + b.minutes * 60000] as const);
  const blocked = new Set(av.blocked);
  const out: string[] = [];
  const first = dayIn(now, av.timezone);
  for (let i = 0; i <= av.horizonDays + 1; i++) {
    const day = addDays(first, i);
    if (blocked.has(day)) continue;
    const wd = weekdayOf(day);
    for (const r of av.rules.filter((x) => x.weekday === wd)) {
      const s = toMin(r.start), e = toMin(r.end);
      for (let t = Math.ceil(s / STEP_MINUTES) * STEP_MINUTES; t + minutes <= e; t += STEP_MINUTES) {
        const start = zonedToUtc(day, t, av.timezone).getTime();
        const end = start + minutes * 60000;
        if (start < earliest || start > latest) continue;
        if (taken.some(([a, b]) => start < b && end > a)) continue;
        out.push(new Date(start).toISOString());
      }
    }
  }
  return [...new Set(out)].sort();
}

/** Darf ein Schüler noch selbst absagen? (24 Stunden vorher, laut AGB) */
export const canCancel = (startsAt: string, status: BookingStatus, now = Date.now()) =>
  (status === "requested" || status === "confirmed") && Date.parse(startsAt) - now >= 24 * 3600_000;

/** Startwerte, solange keine Datenbank verbunden ist (Vorschau). */
export const DEMO_AVAILABILITY: Record<Teacher, Availability> = {
  monica: {
    teacher: "monica", timezone: "America/Mexico_City", leadHours: 12, horizonDays: 92, blocked: [],
    rules: [1, 2, 3, 4].flatMap((d) => [{ weekday: d, start: "09:00", end: "13:00" }, { weekday: d, start: "16:00", end: "19:00" }]).concat([{ weekday: 5, start: "09:00", end: "13:00" }]),
  },
  dominic: { teacher: "dominic", timezone: "America/Mexico_City", leadHours: 12, horizonDays: 92, blocked: [], rules: [{ weekday: 6, start: "10:00", end: "13:00" }] },
};

/** Was man auf der Buchungsseite wählen kann: Einzeltermine und Pakete (5 oder 10 Stunden mit Monica). */
export const PICK_KINDS = ["trial", "lesson", "pack5", "pack10", "native"] as const;
export type PickKind = (typeof PICK_KINDS)[number];
export const PACKS = { pack5: { size: 5, price: 110, months: 6 }, pack10: { size: 10, price: 200, months: 12 } } as const;
export const isPack = (k: PickKind): k is keyof typeof PACKS => k === "pack5" || k === "pack10";
