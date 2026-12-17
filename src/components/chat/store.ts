"use client";

import demo from "@/content/chat-demo.json";
import type { ChatMessage, InboxEntry } from "@/lib/chat";

/** Vorschau ohne Datenbank: Gespräche liegen im Browser (localStorage). */
type Thread = { name: string | null; level: string | null; booked: boolean; messages: ChatMessage[] };
type Store = Record<string, Thread>;

const KEY = "dcm-chat-v1";
export const PREVIEW_ME = "you";

function seed(): Store {
  const now = Date.now();
  const s: Store = {};
  for (const d of demo) {
    s[d.id] = {
      name: d.name, level: d.level, booked: d.booked,
      messages: d.messages.map((m, i) => {
        const at = new Date(now - m.minutesAgo * 60000).toISOString();
        return { id: `${d.id}-${i}`, fromAdmin: m.fromAdmin, body: m.body, createdAt: at, readAt: m.read ? at : null };
      }),
    };
  }
  return s;
}

function load(): Store {
  try {
    const raw = localStorage.getItem(KEY);
    if (raw) return JSON.parse(raw) as Store;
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
function iBooked() {
  try {
    return (JSON.parse(localStorage.getItem("dcm-bookings-v1") || "[]") as unknown[]).length > 0;
  } catch {
    return false;
  }
}

/** Gespräch lesen und die Nachrichten der Gegenseite als gelesen markieren. */
export function previewThread(student: string, asAdmin: boolean): ChatMessage[] {
  const s = load();
  const th = s[student];
  if (!th) return [];
  const now = new Date().toISOString();
  th.messages = th.messages.map((m) => (m.fromAdmin !== asAdmin && !m.readAt ? { ...m, readAt: now } : m));
  save(s);
  return th.messages;
}

export function previewSend(student: string, asAdmin: boolean, body: string, meFallback: string): ChatMessage {
  const s = load();
  const th = (s[student] ??= { name: null, level: null, booked: false, messages: [] });
  if (student === PREVIEW_ME) {
    th.name = myName(meFallback);
    th.booked = iBooked();
  }
  const msg: ChatMessage = { id: `p-${Date.now()}`, fromAdmin: asAdmin, body, createdAt: new Date().toISOString(), readAt: null };
  th.messages.push(msg);
  save(s);
  return msg;
}

export function previewInbox(): InboxEntry[] {
  const s = load();
  return Object.entries(s)
    .map(([id, th]) => {
      const last = th.messages[th.messages.length - 1];
      return {
        studentId: id, name: th.name, email: null, level: th.level,
        lastBody: last?.body ?? null, lastAt: last?.createdAt ?? null, lastFromAdmin: last?.fromAdmin ?? null,
        unread: th.messages.filter((m) => !m.fromAdmin && !m.readAt).length,
        booked: th.booked,
      };
    })
    .sort((a, b) => (b.lastAt ?? "").localeCompare(a.lastAt ?? ""));
}

export const previewUnread = (asAdmin: boolean) =>
  Object.entries(load())
    .filter(([id]) => asAdmin || id === PREVIEW_ME)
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
