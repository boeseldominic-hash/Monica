"use client";

import type { Availability, BookingKind, BookingStatus, Teacher } from "@/lib/booking/slots";

/** Buchung, wie sie die Oberfläche braucht (aus der Datenbank oder, in der Vorschau, aus dem Browser). */
export type UiBooking = {
  id: string;
  teacher: Teacher;
  kind: BookingKind;
  startsAt: string;
  minutes: number;
  status: BookingStatus;
  price: number;
  paid: boolean;
  paidWithCredit: boolean;
  note: string | null;
  /** Paketgröße, wenn die Stunde zu einem 5er- oder 10er-Paket gehört */
  packSize?: number | null;
  packageId?: string | null;
  meetLink?: string | null;
  studentId?: string;
  studentName?: string | null;
  studentEmail?: string | null;
  studentLevel?: string | null;
  /** Von Monica/Dominic vorgeschlagene neue Zeit, bis der Schüler antwortet */
  proposedStartsAt?: string | null;
};

const KEY = "dcm-bookings-v1";

export function loadPreview(): UiBooking[] {
  try {
    return JSON.parse(localStorage.getItem(KEY) || "[]") as UiBooking[];
  } catch {
    return [];
  }
}

export function savePreview(list: UiBooking[]) {
  localStorage.setItem(KEY, JSON.stringify(list));
}

const CREDITS = "dcm-credits-v1";
export const loadPreviewCredits = () => Number(localStorage.getItem(CREDITS) || 0);
export const savePreviewCredits = (n: number) => localStorage.setItem(CREDITS, String(Math.max(0, n)));

export function updatePreview(id: string, patch: Partial<UiBooking>) {
  savePreview(loadPreview().map((b) => (b.id === id ? { ...b, ...patch } : b)));
}

/** Datums- und Zeitformat in der Zeitzone des Besuchers. */
export function fmt(iso: string, locale: string, opts: Intl.DateTimeFormatOptions, timeZone?: string) {
  return new Intl.DateTimeFormat(locale, { ...opts, timeZone }).format(new Date(iso));
}

export const fmtDay = (iso: string, locale: string, tz?: string) => fmt(iso, locale, { weekday: "long", day: "numeric", month: "long" }, tz);
export const fmtTime = (iso: string, locale: string, tz?: string) => fmt(iso, locale, { hour: "2-digit", minute: "2-digit" }, tz);

/** Auszeit von Monica oder Dominic (Urlaub, Termin); in dieser Zeit kann niemand buchen. */
export type TimeOff = { id: string; teacher: Teacher; startsAt: string; endsAt: string; note: string | null };
const OFF = "dcm-timeoff-v1";
export function loadPreviewTimeOff(): TimeOff[] {
  try {
    return JSON.parse(localStorage.getItem(OFF) || "[]") as TimeOff[];
  } catch {
    return [];
  }
}
export const savePreviewTimeOff = (list: TimeOff[]) => localStorage.setItem(OFF, JSON.stringify(list));

/** Wochenzeiten und Sperrtage, die Monica in der Vorschau geändert hat (nur in diesem Browser). */
const AVAIL = "dcm-avail-v1";
type AvailPatch = Pick<Availability, "rules" | "blocked">;
export function loadPreviewAvail(fallback: Availability): Availability {
  try {
    const all = JSON.parse(localStorage.getItem(AVAIL) || "{}") as Record<string, AvailPatch>;
    return all[fallback.teacher] ? { ...fallback, ...all[fallback.teacher] } : fallback;
  } catch {
    return fallback;
  }
}
export function savePreviewAvail(teacher: Teacher, patch: AvailPatch) {
  let all: Record<string, AvailPatch> = {};
  try {
    all = JSON.parse(localStorage.getItem(AVAIL) || "{}");
  } catch {}
  localStorage.setItem(AVAIL, JSON.stringify({ ...all, [teacher]: patch }));
}

/** Buchungen als CSV (Excel-tauglich: Semikolon, UTF-8 mit BOM) herunterladen. */
export function downloadCsv(list: UiBooking[], head: string[], row: (b: UiBooking) => (string | number)[], file: string) {
  const cell = (v: string | number) => `"${String(v).replace(/"/g, '""')}"`;
  const lines = [head, ...[...list].sort((a, b) => a.startsAt.localeCompare(b.startsAt)).map(row)].map((r) => r.map(cell).join(";"));
  const blob = new Blob(["\ufeff" + lines.join("\r\n")], { type: "text/csv;charset=utf-8" });
  const a = document.createElement("a");
  a.href = URL.createObjectURL(blob);
  a.download = file;
  a.click();
  URL.revokeObjectURL(a.href);
}

/** Name des Schülers in der Vorschau: aus „Mein Profil“ in diesem Browser */
export function previewStudentName(fallback: string) {
  try {
    return (JSON.parse(localStorage.getItem("dcm-profile-v1") || "{}").name as string) || fallback;
  } catch {
    return fallback;
  }
}
