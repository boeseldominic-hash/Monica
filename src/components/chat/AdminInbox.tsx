"use client";

import { useCallback, useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import type { ChatMessage, ChatTeacher, InboxEntry } from "@/lib/chat";
import { ChatThread } from "./ChatThread";
import { threadKey } from "@/lib/chat";
import { chatTime, previewInbox } from "./store";

const keyOf = (e: { studentId: string; teacher: ChatTeacher }) => threadKey(e.studentId, e.teacher);

/**
 * Monicas Postfach: Gespräche links, gewähltes Gespräch rechts. Schüler mit Buchung kann sie von sich aus anschreiben.
 * Gespräche mit Dominic stehen mit eigenem Etikett dabei; wer dort antwortet, schreibt als Dominic.
 */
export function AdminInbox({
  preview,
  locale,
  initial,
  selected: initialSelected,
  initialThread,
}: {
  preview: boolean;
  locale: string;
  initial: InboxEntry[];
  /** Schlüssel des Gesprächs: Schüler-ID, bei Dominic "<id>~dominic" */
  selected: string | null;
  initialThread: ChatMessage[];
}) {
  const t = useTranslations("chat");
  const [inbox, setInbox] = useState<InboxEntry[]>(initial);
  const [selected, setSelected] = useState<string | null>(initialSelected);

  const refresh = useCallback(async () => {
    if (preview) return setInbox(previewInbox());
    const res = await fetch("/api/chat/postfach", { cache: "no-store" });
    const data = (await res.json().catch(() => ({}))) as { inbox?: InboxEntry[] };
    if (data.inbox) setInbox(data.inbox);
  }, [preview]);

  useEffect(() => {
    refresh();
    const id = setInterval(() => document.visibilityState === "visible" && refresh(), 15000);
    return () => clearInterval(id);
  }, [refresh]);

  const pick = (e: InboxEntry) => {
    const key = keyOf(e);
    setSelected(key);
    // Ungelesen-Zähler sofort zurücksetzen; das Gespräch markiert beim Laden als gelesen
    setInbox((l) => l.map((x) => (keyOf(x) === key ? { ...x, unread: 0 } : x)));
    const url = new URL(location.href);
    url.searchParams.set("s", e.studentId);
    if (e.teacher === "dominic") url.searchParams.set("t", "dominic");
    else url.searchParams.delete("t");
    history.replaceState(null, "", url);
  };

  const talks = inbox.filter((e) => e.lastAt);
  const toStart = inbox.filter((e) => !e.lastAt && e.booked);
  const current = inbox.find((e) => keyOf(e) === selected);
  const labels = { today: t("today"), yesterday: t("yesterday") };
  const nameOf = (e: InboxEntry) => e.name || e.email || "–";

  const entry = (e: InboxEntry) => {
    const on = keyOf(e) === selected;
    const dom = e.teacher === "dominic";
    return (
    <li key={keyOf(e)}>
      <button
        type="button"
        onClick={() => pick(e)}
        aria-current={on ? "true" : undefined}
        className={`flex w-full items-start gap-3 rounded-2xl px-3 py-2.5 text-left ${on ? "bg-ink text-cream" : "hover:bg-sun-soft"}`}
        data-inbox-entry={e.teacher}
      >
        <span className={`grid h-10 w-10 shrink-0 place-items-center rounded-full font-display font-bold ${on ? "bg-sun text-ink" : dom ? "bg-mint-soft" : "bg-sky-soft"}`}>
          {nameOf(e).slice(0, 1).toUpperCase()}
        </span>
        <span className="min-w-0 flex-1">
          <span className="flex items-center gap-2">
            <span className="truncate font-bold">{nameOf(e)}</span>
            {dom && <span className={`shrink-0 rounded-full px-2 text-[11px] font-bold ${on ? "bg-cream/20" : "bg-mint-soft"}`} data-dominic-tag>{t("dominicTag")}</span>}
            {e.unread > 0 && <span className="shrink-0 rounded-full bg-coral px-2 text-xs font-bold text-white">{t("unread", { n: e.unread })}</span>}
          </span>
          <span className={`block truncate text-sm ${on ? "text-cream/75" : "text-ink-soft"}`}>
            {e.lastBody ? `${e.lastFromAdmin ? `${dom ? "Dominic" : t("you")}: ` : ""}${e.lastBody}` : `${e.level ?? t("noLevel")} · ${t("booked")}`}
          </span>
          {e.lastAt && <span className={`block text-[11px] ${on ? "text-cream/60" : "text-ink-soft"}`}>{chatTime(e.lastAt, locale, labels)}</span>}
        </span>
      </button>
    </li>
    );
  };

  return (
    <div className="grid gap-4" data-chat="admin">
      {preview && <p className="rounded-xl bg-sky-soft px-4 py-2 text-sm">{t("previewNoteAdmin")}</p>}
      <div className="grid gap-5 md:grid-cols-[300px_1fr]">
        <aside className={`card min-w-0 self-start p-3 ${selected ? "hidden md:block" : ""}`}>
          <p className="px-2 pb-2 font-display text-lg font-bold">{t("inbox")}</p>
          {talks.length === 0 ? <p className="px-2 pb-2 text-sm text-ink-soft">{t("inboxEmpty")}</p> : <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">{talks.map(entry)}</ul>}
          {toStart.length > 0 && (
            <>
              <p className="mt-4 px-2 font-display font-bold">{t("start")}</p>
              <p className="px-2 pb-2 text-xs text-ink-soft">{t("startHint")}</p>
              <ul className="grid grid-cols-[minmax(0,1fr)] gap-1">{toStart.map(entry)}</ul>
            </>
          )}
        </aside>
        <div className={selected ? "" : "hidden md:block"}>
          {selected && current ? (
            <>
              <button type="button" className="mb-3 text-sm font-bold underline md:hidden" onClick={() => setSelected(null)}>
                ← {t("back")}
              </button>
              <ChatThread
                key={selected}
                mode="admin"
                student={current.studentId}
                teacher={current.teacher}
                preview={preview}
                locale={locale}
                initial={selected === initialSelected ? initialThread : []}
                title={current.teacher === "dominic" ? t("titleAsDominic", { name: nameOf(current) }) : nameOf(current)}
                subtitle={[current.teacher === "dominic" ? t("asDominic") : null, current.level ?? t("noLevel"), current.booked ? t("booked") : null, current.email].filter(Boolean).join(" · ")}
                onSent={refresh}
              />
            </>
          ) : (
            <div className="card grid h-full min-h-60 place-items-center p-8 text-center text-ink-soft">{t("pick")}</div>
          )}
        </div>
      </div>
    </div>
  );
}
