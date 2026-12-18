"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { MAX_CHAT, type ChatMessage, type ChatTeacher } from "@/lib/chat";
import { chatTime, previewSend, previewThread } from "./store";

const POLL_MS = 12000;

/** Ein Gespräch: Nachrichtenverlauf und Eingabefeld. Für Schüler (mit Monica) und für Monica (mit einem Schüler). */
export function ChatThread({
  mode,
  student,
  teacher = "monica",
  preview,
  locale,
  initial,
  title,
  subtitle,
  onSent,
}: {
  mode: "student" | "admin";
  student: string;
  /** Gespräch mit Monica oder mit Dominic */
  teacher?: ChatTeacher;
  preview: boolean;
  locale: string;
  initial: ChatMessage[];
  title: string;
  subtitle?: string;
  onSent?: () => void;
}) {
  const t = useTranslations("chat");
  const tb = useTranslations("booking");
  const asAdmin = mode === "admin";
  const [list, setList] = useState<ChatMessage[]>(initial);
  const [text, setText] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const scroller = useRef<HTMLDivElement>(null);

  const refresh = useCallback(async () => {
    if (preview) return setList(previewThread(student, asAdmin, teacher));
    const q = new URLSearchParams({ teacher });
    if (asAdmin) q.set("student", student);
    const res = await fetch(`/api/chat?${q}`, { cache: "no-store" });
    const data = (await res.json().catch(() => ({}))) as { messages?: ChatMessage[] };
    if (data.messages) setList(data.messages);
  }, [preview, student, asAdmin, teacher]);

  // Erst laden, dann regelmäßig nachsehen, solange die Seite sichtbar ist
  useEffect(() => {
    refresh();
    const id = setInterval(() => document.visibilityState === "visible" && refresh(), POLL_MS);
    return () => clearInterval(id);
  }, [refresh]);

  useEffect(() => {
    scroller.current?.scrollTo({ top: scroller.current.scrollHeight });
  }, [list.length]);

  async function send(body: string) {
    body = body.trim();
    if (!body || busy) return;
    if (body.length > MAX_CHAT) return setError(t("tooLong"));
    setBusy(true);
    setError(null);
    if (preview) {
      previewSend(student, asAdmin, body, tb("previewStudent"), teacher);
      setList(previewThread(student, asAdmin, teacher));
      setText("");
      setBusy(false);
      onSent?.();
      return;
    }
    const res = await fetch("/api/chat", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ body, teacher, student: asAdmin ? student : undefined }),
    });
    const data = (await res.json().catch(() => ({}))) as { message?: ChatMessage };
    setBusy(false);
    if (!data.message) return setError(t("failed"));
    setList((l) => [...l, data.message!]);
    setText("");
    onSent?.();
  }

  const labels = { today: t("today"), yesterday: t("yesterday") };
  const lastMine = [...list].reverse().find((m) => m.fromAdmin === asAdmin);
  const suggestions = t.raw(teacher === "dominic" ? "suggestionsDominic" : "suggestions") as string[];

  return (
    <section className="card flex h-[min(70vh,620px)] flex-col overflow-hidden !p-0" data-chat-thread>
      <header className={`flex items-center gap-3 border-b border-ink/10 px-5 py-3 ${teacher === "dominic" ? "bg-sky-soft" : "bg-sun-soft"}`}>
        {!asAdmin && (
          <span className="grid h-11 w-11 shrink-0 place-items-center overflow-hidden rounded-full bg-paper">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={teacher === "dominic" ? "/dominic.webp" : "/monica.webp"} alt="" className="h-full w-full object-cover object-top" />
          </span>
        )}
        <div className="min-w-0">
          <p className="truncate font-display text-lg font-bold">{title}</p>
          {subtitle && <p className="truncate text-xs text-ink-soft">{subtitle}</p>}
        </div>
      </header>

      <div ref={scroller} className="flex-1 space-y-3 overflow-y-auto bg-cream/60 px-4 py-5" aria-live="polite">
        {list.length === 0 ? (
          <div className="mx-auto flex max-w-sm flex-col items-center gap-4 py-6 text-center">
            <PixelSchnauzer size={110} mood="idle" />
            <p className="text-sm text-ink-soft">{asAdmin ? t("noMessagesYet") : teacher === "dominic" ? t("emptyDominic") : t("empty")}</p>
            {!asAdmin && (
              <div className="flex flex-wrap justify-center gap-2">
                {suggestions.map((s) => (
                  <button key={s} type="button" className="rounded-full border border-ink/15 bg-paper px-3 py-1.5 text-sm font-semibold hover:bg-sun" onClick={() => setText(s)} data-chat-suggest>
                    {s}
                  </button>
                ))}
              </div>
            )}
          </div>
        ) : (
          list.map((m) => {
            const mine = m.fromAdmin === asAdmin;
            return (
              <div key={m.id} className={`flex ${mine ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-2.5 ${mine ? "rounded-br-md bg-ink text-cream" : "rounded-bl-md border border-ink/10 bg-paper"}`}>
                  <p className="whitespace-pre-wrap break-words text-[0.95rem] leading-relaxed">{m.body}</p>
                  <p className={`mt-1 text-right text-[11px] ${mine ? "text-cream/70" : "text-ink-soft"}`}>
                    {chatTime(m.createdAt, locale, labels)}
                    {mine && m.id === lastMine?.id && ` · ${m.readAt ? t("read") : t("sent")}`}
                  </p>
                </div>
              </div>
            );
          })
        )}
      </div>

      <form
        className="flex items-end gap-2 border-t border-ink/10 bg-paper p-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(text);
        }}
      >
        <textarea
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={(e) => {
            if (e.key === "Enter" && !e.shiftKey) {
              e.preventDefault();
              send(text);
            }
          }}
          rows={2}
          maxLength={MAX_CHAT}
          placeholder={t("placeholder")}
          aria-label={t("placeholder")}
          className="min-h-[2.75rem] flex-1 resize-none rounded-xl border border-ink/15 bg-cream/50 px-3 py-2 text-[0.95rem] outline-none focus:border-ink"
        />
        <button type="submit" disabled={busy || !text.trim()} className="btn btn-primary !py-2.5 text-sm disabled:opacity-50">
          {t("send")}
        </button>
      </form>
      {error && <p className="bg-coral-soft px-4 py-2 text-sm font-semibold" role="alert">{error}</p>}
    </section>
  );
}
