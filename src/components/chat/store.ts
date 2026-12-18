"use client";

import demo from "@/content/chat-demo.json";
import { threadKey, type ChatMessage, type ChatTeacher, type InboxEntry } from "@/lib/chat";

/** Vorschau ohne Datenbank: Gespräche liegen im Browser (localStorage). */
type Thread = { name: string | null; level: string | null; booked: boolean; messages: ChatMessage[] };
type Store = Record<string, Thread>;

const KEY = "dcm-chat-v1";
export const PREVIEW_ME = "you";
const fromKey = (key: string) => (key.endsWith("~dominic") ? { id: key.slice(0, -8), teacher: "dominic" as const } : { id: key, teacher: "monica" as const });

function seed(): Store {
  const now = Date.now();
  const s: Store = {};
  type DemoMsg = { fromAdmin: boolean; body: string; minutesAgo: number; read: boolean };
  const msgs = (id: string, list: DemoMsg[]) =>
    list.map((m, i) => {
      const at = new Date(now - m.minutesAgo * 60000).toISOString();
      return { id: `${id}-${i}`, fromAdmin: m.fromAdmin, body: m.body, createdAt: at, readAt: m.read ? at : null };
    });
  for (const d of demo as (typeof demo[number] & { dominic?: DemoMsg[] })[]) {
    s[d.id] = { name: d.name, level: d.level, booked: d.booked, messages: msgs(d.id, d.messages) };
    if (d.dominic) s[threadKey(d.id, "dominic")] = { name: d.name, level: d.level, booked: true, messages: msgs(`${d.id}-d`, d.dominic) };
  }
  return s;
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) {
      // Ältere Vorschau-Daten: Beispielgespräche mit Dominic einmalig ergänzen
      const s = JSON.parse(raw) as Store;
      if (!localStorage.getItem(KEY + "-dom")) {
        for (const [k, th] of Object.entries(seed())) if (k.endsWith("~dominic") && !s[k]) s[k] = th;
        localStorage.setItem(KEY + "-dom", "1");
        save(s);
      }
      return s;
    }
  } catch {}
  const s = seed();
  localStorage.setItem(KEY, JSON.stringify(s));
  return s;
}
const save = (s: Store) => localStorage.setItem(KEY, JSON.stringify(s));

function myName(fallback: string) {
  try {
    return (JSON.parse(localStorage.getItem("dcm-profile-v1") || "{}").name as string) || fallback;
  } catch {
    return fallback;
  }
}
function iBooked(teacher: ChatTeacher = "monica") {
  try {
    return (JSON.parse(localStorage.getItem("dcm-bookings-v1") || "[]") as { teacher?: string }[]).some((b) => (b.teacher ?? "monica") === teacher);
  } catch {
    return false;
  }
}
/** Vorschau: hat "ich" bei Dominic gebucht? */
export const previewBookedDominic = () => iBooked("dominic");

/** Gespräch lesen und die Nachrichten der Gegenseite als gelesen markieren. */
export function previewThread(student: string, asAdmin: boolean, teacher: ChatTeacher = "monica"): ChatMessage[] {
  const s = load();
  const th = s[threadKey(student, teacher)];
  if (!th) return [];
  const now = new Date().toISOString();
  th.messages = th.messages.map((m) => (m.fromAdmin !== asAdmin && !m.readAt ? { ...m, readAt: now } : m));
  save(s);
  return th.messages;
}

export function previewSend(student: string, asAdmin: boolean, body: string, meFallback: string, teacher: ChatTeacher = "monica"): ChatMessage {
  const s = load();
  const th = (s[threadKey(student, teacher)] ??= { name: null, level: null, booked: false, messages: [] });
  if (student === PREVIEW_ME) {
    th.name = myName(meFallback);
    th.booked = iBooked(teacher);
  }
  const msg: ChatMessage = { id: `p-${Date.now()}`, fromAdmin: asAdmin, body, createdAt: new Date().toISOString(), readAt: null };
  th.messages.push(msg);
  save(s);
  return msg;
}

export function previewInbox(): InboxEntry[] {
  const s = load();
  return Object.entries(s)
    .map(([key, th]) => {
      const last = th.messages[th.messages.length - 1];
      const { id, teacher } = fromKey(key);
      return {
        studentId: id, teacher, name: th.name, email: null, level: th.level,
        lastBody: last?.body ?? null, lastAt: last?.createdAt ?? null, lastFromAdmin: last?.fromAdmin ?? null,
        unread: th.messages.filter((m) => !m.fromAdmin && !m.readAt).length,
        booked: th.booked,
      };
    })
    .sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""));
}

export const previewUnread = (asAdmin: boolean) =>
  Object.entries(load())
    .filter(([key]) => asAdmin || fromKey(key).id === PREVIEW_ME)
    .reduce((n, [, th]) => n + th.messages.filter((m) => m.fromAdmin !== asAdmin && !m.readAt).length, 0);

/** Zeitangabe wie in Messengern: heute nur Uhrzeit, sonst Datum. */
export function chatTime(iso: string, locale: string, labels: { today: string; yesterday: string }) {
  const d = new Date(iso);
  const time = new Intl.DateTimeFormat(locale, { hour: "2-digit", minute: "2-digit" }).format(d);
  const day = (x: Date) => x.toDateString();
  const now = new Date();
  if (day(d) === day(now)) return `${labels.today}, ${time}`;
  if (day(d) === day(new Date(now.getTime() - 864e5))) return `${labels.yesterday}, ${time}`;
  return `${new Intl.DateTimeFormat(locale, { day: "numeric", month: "short" }).format(d)}, ${time}`;
}
