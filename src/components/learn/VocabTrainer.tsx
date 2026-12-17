"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { synonymsFor } from "@/lib/exercises/synonyms";
import { buildSession, checkAnswer, loadSrs, localDay, MAX_BOX, review, saveSrs, srsKey, srsSummary, type SrsCard } from "@/lib/exercises/srs";

export type TrainerWord = { de: string; tr: string; group: string };
type Result = ReturnType<typeof checkAnswer>["result"] | "skip";

/**
 * Vokabeltrainer: zeigt die Übersetzung, der Schüler tippt das deutsche Wort.
 * Angemeldet speichert der Server, in der Vorschau dieser Browser.
 */
export function VocabTrainer({ sources, initial, online }: { sources: { id: string; label: string; words: TrainerWord[] }[]; initial: Record<string, SrsCard> | null; online: boolean }) {
  const t = useTranslations("trainer");
  const locale = useLocale();
  const [cards, setCards] = useState<Record<string, SrsCard>>(initial ?? {});
  const [source, setSource] = useState(sources.find((s) => s.words.length)?.id ?? sources[0]?.id);
  const [queue, setQueue] = useState<TrainerWord[] | null>(null);
  const [pos, setPos] = useState(0);
  const [given, setGiven] = useState("");
  const [result, setResult] = useState<Result | null>(null);
  const [hintWord, setHintWord] = useState("");
  const [score, setScore] = useState({ right: 0, total: 0 });
  const [retried, setRetried] = useState<Set<string>>(new Set());
  const input = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!initial) setCards(loadSrs().cards);
  }, [initial]);

  const words = useMemo(() => sources.find((s) => s.id === source)?.words ?? [], [sources, source]);
  const sum = srsSummary(words, cards);
  const word = queue?.[pos];

  function start() {
    setQueue(buildSession(words, cards));
    setPos(0);
    setScore({ right: 0, total: 0 });
    setRetried(new Set());
    setResult(null);
    setGiven("");
    setTimeout(() => input.current?.focus(), 50);
  }

  function answer(skip = false) {
    if (!word || result) return;
    const checked = skip ? { result: "skip" as const, word: word.de } : checkAnswer(word.de, given, synonymsFor(word.de, word.tr));
    const r: Result = checked.result;
    setHintWord(checked.word);
    const ok = r === "exact" || r === "close" || r === "synonym";
    const key = srsKey(word.de);
    const card = review(cards[key], ok);
    const next = { ...cards, [key]: card };
    setCards(next);
    setResult(r);
    const day = localDay(new Date());
    if (!retried.has(key)) setScore((s) => ({ right: s.right + (ok ? 1 : 0), total: s.total + 1 }));
    if (!ok && !retried.has(key)) {
      setQueue((q) => (q ? [...q, word] : q));
      setRetried((s) => new Set(s).add(key));
    }
    if (online) {
      fetch("/api/vokabeln", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ word: word.de, ...card, day }) }).catch(() => null);
    } else {
      const s = loadSrs();
      saveSrs({ cards: next, days: s.days.includes(day) ? s.days : [...s.days, day] });
    }
  }

  function advance() {
    setPos((p) => p + 1);
    setResult(null);
    setGiven("");
    setTimeout(() => input.current?.focus(), 50);
  }

  function speak(text: string) {
    if (typeof window === "undefined" || !("speechSynthesis" in window)) return;
    window.speechSynthesis.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = 0.9;
    window.speechSynthesis.speak(u);
  }

  const nextDate = sum.next ? new Date(`${sum.next}T12:00:00`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long" }) : null;

  // ── Sitzung läuft ──
  if (queue && word) {
    const ok = result === "exact" || result === "close" || result === "synonym";
    const box = cards[srsKey(word.de)]?.box ?? 0;
    return (
      <div className="card mx-auto mt-6 max-w-xl bg-paper p-6 sm:p-8" data-trainer-card>
        <div className="flex items-center justify-between text-sm font-bold text-ink-soft">
          <span>{t("progress", { i: pos + 1, n: queue.length })}</span>
          <span className="rounded-full bg-cream px-3 py-0.5">{word.group}</span>
        </div>
        <div className="mt-2 h-2 rounded-full bg-cream">
          <div className="h-2 rounded-full bg-mint transition-all" style={{ width: `${(pos / queue.length) * 100}%` }} />
        </div>
        <p className="mt-8 text-sm font-bold uppercase tracking-widest text-ink-soft">{t("prompt")}</p>
        <p className="mt-2 font-display text-3xl font-bold" data-trainer-prompt>{word.tr}</p>
        <form
          className="mt-6 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (result) advance();
            else if (given.trim()) answer();
          }}
        >
          <input
            ref={input}
            value={given}
            onChange={(e) => setGiven(e.target.value)}
            readOnly={!!result}
            autoComplete="off"
            autoCapitalize="off"
            spellCheck={false}
            placeholder={t("placeholder")}
            className="min-w-0 flex-1 rounded-2xl border-2 border-ink/20 bg-cream px-4 py-3 text-lg focus:border-ink focus:outline-none"
            data-trainer-input
          />
          {result ? (
            <button type="submit" className="btn btn-primary" data-trainer-next>{t("next")} →</button>
          ) : (
            <button type="submit" className="btn btn-primary" disabled={!given.trim()} data-trainer-check>{t("check")}</button>
          )}
        </form>
        {!result && (
          <button type="button" onClick={() => answer(true)} className="mt-3 text-sm font-semibold text-ink-soft underline underline-offset-4 hover:text-coral" data-trainer-skip>
            {t("dontKnow")}
          </button>
        )}
        {result && (
          <div className={`mt-5 flex items-center gap-4 rounded-2xl p-4 ${ok ? "bg-mint-soft" : "bg-coral-soft"}`} data-trainer-result>
            <PixelSchnauzer size={70} mood={ok ? "happy" : "sad"} pose="sit" />
            <div className="flex-1">
              <p className="font-display text-xl font-bold">{ok ? t("right") : t("notQuite")}</p>
              <p className="mt-1">{t(result === "skip" ? "wrong" : result, { word: hintWord || word.de })}</p>
              {!ok && <p className="mt-1 text-sm text-ink-soft">{t("again")}</p>}
              {ok && <p className="mt-1 text-sm text-ink-soft">{t("box", { n: box, max: MAX_BOX })}</p>}
            </div>
            <button type="button" onClick={() => speak(word.de)} className="btn btn-light !px-3 !py-2 text-sm" aria-label={t("listen")}>🔊</button>
          </div>
        )}
      </div>
    );
  }

  // ── Sitzung fertig ──
  if (queue && !word) {
    return (
      <div className="card mx-auto mt-6 flex max-w-xl flex-col items-center gap-4 bg-sun-soft p-8 text-center" data-trainer-done>
        <PixelSchnauzer size={130} mood="happy" pose="beg" />
        <p className="font-display text-3xl font-bold">{t("doneTitle")}</p>
        <p>{t("doneText", { right: score.right, total: score.total })}</p>
        <div className="flex flex-wrap justify-center gap-3">
          {srsSummary(words, cards).due + srsSummary(words, cards).fresh > 0 && (
            <button type="button" onClick={start} className="btn btn-primary">{t("more")}</button>
          )}
          <button type="button" onClick={() => setQueue(null)} className="btn btn-light">{t("overview")}</button>
        </div>
      </div>
    );
  }

  // ── Übersicht ──
  const ready = Math.min(sum.due, 20) + Math.min(sum.fresh, Math.max(0, Math.min(10, 20 - sum.due)));
  return (
    <div className="mt-6 grid gap-6" data-trainer>
      <div className="flex flex-wrap items-center gap-2">
        <span className="mr-1 font-bold">{t("source")}</span>
        {sources.map((s) => (
          <button
            key={s.id}
            type="button"
            onClick={() => setSource(s.id)}
            className={`rounded-full border border-ink/10 px-4 py-1 font-display font-bold ${source === s.id ? "bg-ink text-cream" : "bg-paper"}`}
            data-trainer-source={s.id}
          >
            {s.label}
          </button>
        ))}
      </div>
      <div className="card flex flex-col items-center gap-6 bg-paper p-7 sm:flex-row">
        <PixelSchnauzer size={120} pose="sit" prop="glasses" mood={sum.due ? "idle" : "happy"} />
        <div className="flex-1">
          <div className="flex flex-wrap gap-2 text-sm font-bold">
            <span className="rounded-full bg-coral-soft px-3 py-1">{t("due", { n: sum.due })}</span>
            <span className="rounded-full bg-sky-soft px-3 py-1">{t("fresh", { n: sum.fresh })}</span>
            <span className="rounded-full bg-mint-soft px-3 py-1">{t("known", { n: sum.known })}</span>
          </div>
          <p className="mt-4">{words.length ? t("intro") : t("noWords")}</p>
          {words.length > 0 && ready === 0 && (
            <p className="mt-2 font-semibold">{t("nothing")} {nextDate && t("nextDate", { date: nextDate })}</p>
          )}
          {ready > 0 && (
            <button type="button" onClick={start} className="btn btn-primary mt-5" data-trainer-start>{t("start", { n: ready })}</button>
          )}
        </div>
      </div>
    </div>
  );
}
