"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { BUILD_SEP, grade, MATCH_SEP, PERFECT_BONUS, pointsFor, SUMMARY_KINDS, type Exercise } from "@/lib/exercises/types";
import { forgetSeen, loadProgress, saveRound, type ArchiveEntry } from "@/lib/exercises/local";
import type { Track } from "@/lib/exercises/types";
import { ListenPlayer } from "./ListenPlayer";
import { PictureCard } from "./PictureCard";

type Phase = "loading" | "play" | "done" | "empty" | "error" | "limit";
type Result = { ex: Exercise; given: string; correct: boolean; close?: boolean };

export function ExerciseRound({ level }: { level: Track }) {
  const t = useTranslations("learn");
  const locale = useLocale();
  const [phase, setPhase] = useState<Phase>("loading");
  const [mode, setMode] = useState<"account" | "preview">("preview");
  const [items, setItems] = useState<Exercise[]>([]);
  const [index, setIndex] = useState(0);
  const [results, setResults] = useState<Result[]>([]);
  const [earned, setEarned] = useState(0);

  const load = useCallback(async () => {
    setPhase("loading");
    setIndex(0);
    setResults([]);
    setEarned(0);
    try {
      const p = loadProgress();
      const res = await fetch("/api/lernen/runde", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ level, locale, seen: p.seen }),
      });
      if (res.status === 429) return setPhase("limit");
      if (!res.ok) return setPhase("error");
      const data = (await res.json()) as { mode: "account" | "preview"; exercises: Exercise[] };
      setMode(data.mode);
      setItems(data.exercises);
      setPhase(data.exercises.length ? "play" : "empty");
    } catch {
      setPhase("error");
    }
  }, [level, locale]);

  useEffect(() => {
    load();
  }, [load]);

  const onAnswered = (r: Result) => setResults((prev) => [...prev, r]);

  const finish = async () => {
    const perfect = results.length > 0 && results.every((r) => r.correct);
    const entries: ArchiveEntry[] = results.map((r, i) => ({
      ...r,
      points: (r.correct ? pointsFor(level) : 0) + (perfect && i === results.length - 1 ? PERFECT_BONUS : 0),
      at: new Date().toISOString(),
    }));
    setEarned(entries.reduce((s, e) => s + e.points, 0));
    setPhase("done");
    if (mode === "account") {
      await fetch("/api/lernen/ergebnis", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({ results: results.map((r) => ({ id: r.ex.id, answer: r.given })) }),
      }).catch(() => null);
    } else {
      saveRound(entries);
    }
  };

  const current = items[index];
  const answered = results.length > index;
  const lastCorrect = answered ? results[index].correct : null;

  return (
    <div data-round={level}>
      {mode === "preview" && phase !== "loading" && (
        <p className="mb-6 rounded-2xl border-2 border-dashed border-ink/40 bg-paper/70 px-4 py-3 text-sm text-ink-soft">{t("previewNote")}</p>
      )}

      {phase === "loading" && (
        <Centered mood="sleep">
          <p className="font-display text-xl font-bold">{t("loading")}</p>
        </Centered>
      )}

      {(phase === "error" || phase === "limit") && (
        <Centered mood="idle">
          <p className="font-display text-xl font-bold">{t(phase === "error" ? "error" : "limit")}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {phase === "error" && <button onClick={load} className="btn btn-primary">{t("again")}</button>}
            <Link href="/lernen" className="btn btn-light">{t("back")}</Link>
          </div>
        </Centered>
      )}

      {phase === "empty" && (
        <Centered mood="happy">
          <p className="font-display text-xl font-bold">{t("bankDone")}</p>
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            {mode === "preview" && (
              <button
                onClick={() => {
                  forgetSeen(level);
                  load();
                }}
                className="btn btn-primary"
              >
                {t("resetBank")}
              </button>
            )}
            <Link href="/lernen" className="btn btn-light">{t("back")}</Link>
          </div>
        </Centered>
      )}

      {phase === "play" && current && (
        <div className="grid grid-cols-1 gap-8 md:grid-cols-[minmax(0,1fr)_180px] md:items-start">
          <div className="min-w-0">
            <div className="mb-4 flex items-center justify-between gap-4">
              <p className="shrink-0 text-sm font-bold whitespace-nowrap text-ink-soft">{t("progress", { n: index + 1, total: items.length })}</p>
              <div className="flex min-w-0 flex-1 justify-end gap-1" aria-hidden>
                {items.map((it, i) => (
                  <span
                    key={it.id}
                    className={`h-2.5 w-7 min-w-1.5 shrink rounded-full border border-ink/10 ${
                      i < results.length ? (results[i].correct ? "bg-mint" : "bg-coral") : i === index ? "bg-sun" : "bg-paper"
                    }`}
                  />
                ))}
              </div>
            </div>
            <AnimatePresence mode="wait">
              <motion.div
                key={current.id}
                initial={{ opacity: 0, x: 30 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: -30 }}
                transition={{ duration: 0.25 }}
              >
                <ExerciseCard ex={current} locked={answered} onAnswer={(given) => {
                    const g = grade(current, given);
                    onAnswered({ ex: current, given, correct: g !== "wrong", close: g === "close" });
                  }} />
              </motion.div>
            </AnimatePresence>

            {answered && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className={`card mt-5 p-5 ${lastCorrect ? "bg-mint-soft" : "bg-coral-soft"}`}
                role="status"
              >
                <p className="font-display text-xl font-bold">{results[index].close ? t("almost") : lastCorrect ? t("correct") : t("wrong")}</p>
                {results[index].close && current.kind !== "article" && (
                  <p className="mt-1">
                    {t("almostNote")} <strong>{current.answer}</strong>
                  </p>
                )}
                {current.kind === "error" && (
                  <p className="mt-1">
                    {t("errorFix")}: <span className="font-semibold line-through decoration-coral decoration-2">{current.answer}</span> → <strong>{current.hint}</strong>
                  </p>
                )}
                {!lastCorrect && !SUMMARY_KINDS.includes(current.kind) && current.kind !== "error" && current.kind !== "build" && (
                  <p className="mt-1">
                    {t("solution")}: <strong>{current.answer}</strong>
                  </p>
                )}
                {current.kind === "build" && (
                  <p className="mt-1">
                    {lastCorrect ? "" : `${t("solution")}: `}
                    <strong>{current.answer} = {current.hint}</strong>
                  </p>
                )}
                <p className="mt-2 text-ink-soft">{current.explanation}</p>
                {current.translation && (
                  <p className="mt-2 text-sm text-ink-soft">
                    <span className="font-bold">{t("translation")}:</span> {current.translation}
                  </p>
                )}
                <div className="mt-4">
                  {index + 1 < items.length ? (
                    <button onClick={() => setIndex(index + 1)} className="btn btn-primary">{t("next")}</button>
                  ) : (
                    <button onClick={finish} className="btn btn-primary">{t("finish")}</button>
                  )}
                </div>
              </motion.div>
            )}
          </div>
          <div className="hidden justify-center md:flex">
            <PixelSchnauzer size={170} pose="sit" mood={lastCorrect === null ? "idle" : lastCorrect ? "happy" : "sad"} />
          </div>
        </div>
      )}

      {phase === "done" && (
        <Centered mood="happy">
          <p className="font-display text-4xl font-bold">{t("roundDone")}</p>
          <p className="mt-2 text-lg">{t("roundScore", { correct: results.filter((r) => r.correct).length, total: results.length })}</p>
          <p className="mt-3 inline-block rounded-full border border-ink/10 bg-sun px-4 py-1 font-display text-2xl font-bold">
            {t("pointsEarned", { points: earned })}
          </p>
          {results.every((r) => r.correct) && <p className="mt-3 font-bold text-mint">{t("perfect", { bonus: PERFECT_BONUS })}</p>}
          <div className="mt-6 flex flex-wrap justify-center gap-3">
            <button onClick={load} className="btn btn-primary">{t("again")}</button>
            <Link href="/lernen/archiv" className="btn btn-light">{t("archive")}</Link>
            <Link href="/lernen" className="btn btn-light">{t("back")}</Link>
          </div>
        </Centered>
      )}
    </div>
  );
}

function Centered({ mood, children }: { mood: "idle" | "happy" | "sleep"; children: React.ReactNode }) {
  return (
    <div className="card flex flex-col items-center gap-4 p-10 text-center">
      <PixelSchnauzer size={150} pose="sit" mood={mood} />
      <div>{children}</div>
    </div>
  );
}

/** Eine Übung: Auswahl, Lücke oder Wortreihenfolge. */
function ExerciseCard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const [given, setGiven] = useState("");
  const [picked, setPicked] = useState<number[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    setGiven("");
    setPicked([]);
    if (ex.kind === "gap" || ex.kind === "dictation") inputRef.current?.focus();
  }, [ex.id, ex.kind]);

  const [before, after] = ex.sentence.split("___");

  return (
    <div className="card bg-paper p-6 sm:p-8">
      <div className="flex flex-wrap items-center gap-2">
        <span className="rounded-full border border-ink/10 bg-sky-soft px-3 py-0.5 text-xs font-bold">{ex.topic}</span>
        <p className="text-sm font-bold text-ink-soft">{ex.instruction}</p>
      </div>

      {ex.kind === "reading" && ex.passage && (
        <>
          {ex.passage.listen ? (
            <ListenPlayer title={ex.passage.title} text={ex.passage.text} reveal={locked} />
          ) : (
            <article className="mt-5 max-h-[22rem] overflow-y-auto rounded-2xl border border-ink/10 bg-cream p-5">
              <h3 className="font-display text-xl font-bold">{ex.passage.title}</h3>
              {ex.passage.text.split(/\n\s*\n/).map((para, i) => (
                <p key={i} className="mt-3 whitespace-pre-line leading-relaxed">{para}</p>
              ))}
            </article>
          )}
          <p className="mt-5 font-display text-xl font-bold leading-snug sm:text-2xl">{ex.sentence}</p>
          <div className="mt-4 grid gap-3">
            {ex.options.map((o, i) => {
              const state = !locked ? "" : o === ex.answer ? "bg-mint-soft" : o === given ? "bg-coral-soft" : "opacity-60";
              return (
                <button
                  key={o}
                  disabled={locked}
                  onClick={() => {
                    setGiven(o);
                    onAnswer(o);
                  }}
                  className={`btn btn-light justify-start !rounded-2xl text-left whitespace-normal ${state}`}
                >
                  <span className="mr-2 font-display font-bold">{"abcd"[i]})</span>
                  {o}
                </button>
              );
            })}
          </div>
        </>
      )}

      {ex.kind === "match" && <MatchBoard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "article" && <ArticleBlitz ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "sort" && <SortBoard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "build" && <BuildBoard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {(ex.kind === "halves" || ex.kind === "opposites") && <MatchBoard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "numbers" && <NumbersCard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "cases" && <CasesCard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "conjugate" && <ConjugateBoard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "scramble" && <ScrambleBoard ex={ex} locked={locked} onAnswer={onAnswer} />}
      {ex.kind === "picture" && <PictureCard ex={ex} locked={locked} onAnswer={onAnswer} />}

      {ex.kind === "dialog" && (
        <div className="mt-5 grid gap-2 rounded-2xl border border-ink/10 bg-cream p-4" data-dialog>
          {dialogTurns(ex.sentence).map((turn, i) => (
            <div key={i} className={`flex ${turn.side ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[85%] rounded-2xl px-4 py-2.5 ${turn.side ? "rounded-br-sm bg-sky-soft" : "rounded-bl-sm bg-paper"}`}>
                {turn.name && <p className="text-xs font-bold text-ink-soft">{turn.name}</p>}
                <p className="text-lg">
                  {turn.text.split("___").map((part, k, arr) => (
                    <span key={k}>
                      {part}
                      {k < arr.length - 1 && (
                        <span className="mx-1 inline-block min-w-16 border-b-4 border-dashed border-coral px-1 text-center font-semibold text-coral">
                          {locked ? ex.answer : "?"}
                        </span>
                      )}
                    </span>
                  ))}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}

      {ex.kind === "transform" && (
        <div className="mt-5" data-transform>
          <p className="rounded-2xl border border-ink/10 bg-cream p-4 font-display text-xl font-bold leading-snug sm:text-2xl">{ex.sentence}</p>
          <p className="mt-3 font-bold text-coral">→ {ex.hint}</p>
        </div>
      )}

      {(ex.kind === "dialog" || ex.kind === "transform") && (
        <div className="mt-5 grid gap-3">
          {ex.options.map((o, i) => {
            const state = !locked ? "" : o === ex.answer ? "bg-mint-soft" : o === given ? "bg-coral-soft" : "opacity-60";
            return (
              <button
                key={o}
                disabled={locked}
                data-o={i}
                onClick={() => {
                  setGiven(o);
                  onAnswer(o);
                }}
                className={`btn btn-light justify-start !rounded-2xl text-left whitespace-normal ${state}`}
              >
                <span className="mr-2 font-display font-bold">{"abc"[i]})</span>
                {o}
              </button>
            );
          })}
        </div>
      )}

      {ex.kind === "dictation" && <SpeakButtons text={ex.answer} reveal={locked} />}

      {ex.kind === "error" && (
        <div className="mt-5 flex flex-wrap gap-2" data-error-words>
          {ex.sentence.split(" ").map((w, i) => {
            const word = w.replace(/[.,!?;:„“"]/g, "");
            const wrong = word === ex.answer;
            const state = !locked ? "bg-paper hover:bg-sun-soft" : wrong ? "bg-mint-soft" : word === given ? "bg-coral-soft" : "bg-paper opacity-70";
            return (
              <button
                key={i}
                disabled={locked}
                data-word={i}
                onClick={() => {
                  setGiven(word);
                  onAnswer(word);
                }}
                className={`rounded-xl border border-ink/10 px-3 py-2 font-display text-xl font-bold sm:text-2xl ${state}`}
              >
                {w}
              </button>
            );
          })}
        </div>
      )}

      {(ex.kind === "choice" || ex.kind === "gap") && (
        <p className="mt-5 font-display text-2xl font-bold leading-relaxed sm:text-3xl">
          {before}
          <span className="mx-1 inline-block min-w-20 border-b-4 border-dashed border-coral px-1 text-center text-coral">
            {locked ? ex.answer : ex.kind === "choice" ? "?" : given || " "}
          </span>
          {after}
          {ex.hint && <span className="ml-2 text-base font-semibold text-ink-soft">({ex.hint})</span>}
        </p>
      )}

      {ex.kind === "choice" && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {ex.options.map((o) => {
            const state = !locked ? "" : o === ex.answer ? "bg-mint-soft" : o === given ? "bg-coral-soft" : "opacity-60";
            return (
              <button
                key={o}
                disabled={locked}
                onClick={() => {
                  setGiven(o);
                  onAnswer(o);
                }}
                className={`btn btn-light justify-start !rounded-2xl text-left text-lg whitespace-normal ${state}`}
              >
                {o}
              </button>
            );
          })}
        </div>
      )}

      {(ex.kind === "gap" || ex.kind === "dictation") && (
        <form
          className="mt-6 flex flex-col gap-3 sm:flex-row"
          onSubmit={(e) => {
            e.preventDefault();
            if (given.trim() && !locked) onAnswer(given.trim());
          }}
        >
          <input
            ref={inputRef}
            value={given}
            disabled={locked}
            onChange={(e) => setGiven(e.target.value)}
            placeholder={t("typeHere")}
            autoCapitalize="off"
            autoCorrect="off"
            spellCheck={false}
            className="flex-1 rounded-2xl border border-ink/10 bg-cream px-4 py-3 text-lg outline-none focus:bg-paper focus:ring-4 focus:ring-sun"
          />
          {!locked && (
            <button type="submit" className="btn btn-primary" disabled={!given.trim()}>
              {t("check")}
            </button>
          )}
        </form>
      )}

      {ex.kind === "order" && (
        <div className="mt-5">
          <p className="text-sm text-ink-soft">{t("tapWords")}</p>
          <div className="mt-3 flex min-h-16 flex-wrap gap-2 rounded-2xl border-2 border-dashed border-ink/50 bg-cream p-3">
            {picked.map((i) => (
              <button
                key={i}
                disabled={locked}
                onClick={() => setPicked(picked.filter((p) => p !== i))}
                className="rounded-xl border border-ink/10 bg-sun px-3 py-1.5 font-semibold"
              >
                {ex.options[i]}
              </button>
            ))}
          </div>
          <div className="mt-3 flex flex-wrap gap-2">
            {ex.options.map((w, i) =>
              picked.includes(i) ? null : (
                <button
                  key={i}
                  disabled={locked}
                  data-pool
                  onClick={() => setPicked([...picked, i])}
                  className="rounded-xl border border-ink/10 bg-paper px-3 py-1.5 font-semibold hover:bg-sun-soft"
                >
                  {w}
                </button>
              ),
            )}
          </div>
          {!locked && (
            <div className="mt-5 flex gap-3">
              <button
                className="btn btn-primary"
                disabled={picked.length !== ex.options.length}
                onClick={() => {
                  const sentence = picked.map((i) => ex.options[i]).join(" ");
                  setGiven(sentence);
                  onAnswer(sentence);
                }}
              >
                {t("check")}
              </button>
              <button className="btn btn-light" onClick={() => setPicked([])} disabled={picked.length === 0}>
                {t("clear")}
              </button>
            </div>
          )}
          {locked && (
            <p className="mt-4 text-ink-soft">
              {t("yourAnswer")}: <span className="font-semibold text-ink">{given}</span>
            </p>
          )}
        </div>
      )}
    </div>
  );
}

/** Diktat: der Browser liest den Satz vor (Web Speech API, keine Kosten); nach der Antwort steht er da. */
function SpeakButtons({ text, reveal }: { text: string; reveal: boolean }) {
  const t = useTranslations("learn");
  const [supported, setSupported] = useState(true);
  useEffect(() => {
    setSupported("speechSynthesis" in window);
    return () => {
      if ("speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, [text]);
  const speak = (rate: number) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text);
    u.lang = "de-DE";
    u.rate = rate;
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("de"));
    if (voice) u.voice = voice;
    synth.speak(u);
  };
  return (
    <div className="mt-5 rounded-2xl border border-ink/10 bg-sky-soft p-5" data-dictation>
      {supported ? (
        <div className="flex flex-wrap items-center gap-3">
          <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 bg-paper text-xl">🎧</span>
          <button type="button" onClick={() => speak(0.9)} className="btn btn-primary" data-play>▶ {t("dictPlay")}</button>
          <button type="button" onClick={() => speak(0.65)} className="btn btn-light" data-slow>{t("dictSlow")}</button>
        </div>
      ) : (
        <p className="text-sm text-ink-soft">
          {t("dictNoVoice")} <strong>{text}</strong>
        </p>
      )}
      {reveal && <p className="mt-4 font-display text-xl font-bold">{text}</p>}
    </div>
  );
}

const PAIR_COLORS = ["bg-sun", "bg-sky-soft", "bg-mint-soft", "bg-coral-soft", "bg-sun-soft"];

/** Zuordnen: deutsches Wort antippen, dann die Übersetzung. Antwort = deutsche Wörter in der Reihenfolge der rechten Spalte. */
function MatchBoard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const right = ex.right ?? [];
  const [sel, setSel] = useState<number | null>(null);
  // pairs[r] = Index des deutschen Worts, das der Übersetzung r zugeordnet ist
  const [pairs, setPairs] = useState<(number | null)[]>(() => right.map(() => null));
  const solution = ex.answer.split(MATCH_SEP);

  useEffect(() => {
    setSel(null);
    setPairs((ex.right ?? []).map(() => null));
  }, [ex.id, ex.right]);

  const colorOfLeft = (l: number) => {
    const r = pairs.indexOf(l);
    return r >= 0 ? PAIR_COLORS[r % PAIR_COLORS.length] : "";
  };
  const pickRight = (r: number) => {
    if (locked) return;
    if (sel === null) {
      if (pairs[r] !== null) setPairs(pairs.map((p, i) => (i === r ? null : p)));
      return;
    }
    setPairs(pairs.map((p, i) => (i === r ? sel : p === sel ? null : p)));
    setSel(null);
  };
  const pickLeft = (l: number) => {
    if (locked) return;
    const r = pairs.indexOf(l);
    if (r >= 0) {
      setPairs(pairs.map((p, i) => (i === r ? null : p)));
      setSel(null);
    } else setSel(sel === l ? null : l);
  };
  const complete = pairs.every((p) => p !== null);

  return (
    <div className="mt-5">
      <p className="text-sm text-ink-soft">{t(ex.kind === "halves" ? "halvesHelp" : ex.kind === "opposites" ? "oppositesHelp" : "matchHelp")}</p>
      <div className={`mt-4 grid gap-3 sm:gap-6 ${ex.kind === "halves" ? "grid-cols-1 sm:grid-cols-2" : "grid-cols-2"}`}>
        <div className="grid content-start gap-2">
          {ex.options.map((w, l) => (
            <button
              key={w}
              disabled={locked}
              data-left={l}
              onClick={() => pickLeft(l)}
              className={`rounded-2xl border border-ink/10 px-3 py-2.5 text-left font-semibold ${colorOfLeft(l) || "bg-paper"} ${
                sel === l ? "ring-2 ring-ink" : ""
              }`}
            >
              {w}
            </button>
          ))}
        </div>
        <div className="grid content-start gap-2">
          {right.map((w, r) => {
            const p = pairs[r];
            const ok = locked && p !== null && ex.options[p] === solution[r];
            const state = locked ? (ok ? "bg-mint-soft" : "bg-coral-soft") : p !== null ? PAIR_COLORS[r % PAIR_COLORS.length] : "bg-cream";
            return (
              <button
                key={w}
                disabled={locked}
                data-right={r}
                onClick={() => pickRight(r)}
                className={`rounded-2xl border border-ink/10 px-3 py-2.5 text-left ${state}`}
              >
                <span className="block">{w}</span>
                {p !== null && !locked && <span className="block text-xs font-bold text-ink-soft">↔ {ex.options[p]}</span>}
                {locked && (
                  <span className="block text-xs font-bold">
                    {ok ? `✓ ${solution[r]}` : `✗ ${p !== null ? ex.options[p] : "–"} → ${solution[r]}`}
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </div>
      {!locked && (
        <div className="mt-5 flex gap-3">
          <button className="btn btn-primary" disabled={!complete} onClick={() => onAnswer(pairs.map((p) => (p === null ? "" : ex.options[p])).join(MATCH_SEP))}>
            {t("check")}
          </button>
          <button className="btn btn-light" disabled={pairs.every((p) => p === null)} onClick={() => setPairs(right.map(() => null))}>
            {t("clear")}
          </button>
        </div>
      )}
    </div>
  );
}

/** Dialogzeilen "Name: Text"; der erste Sprecher steht links, der zweite rechts. */
export function dialogTurns(text: string) {
  const names: string[] = [];
  return text.split("\n").map((line) => {
    const m = /^([^:]{1,24}):\s*(.*)$/.exec(line);
    const name = m ? m[1].trim() : "";
    if (name && !names.includes(name)) names.push(name);
    return { name, text: m ? m[2] : line, side: name ? names.indexOf(name) % 2 : 0 };
  });
}

const ARTICLES = ["der", "die", "das"] as const;
const ARTICLE_COLORS: Record<string, string> = { der: "bg-sky-soft", die: "bg-coral-soft", das: "bg-mint-soft" };
const BLITZ_MS = 10000;

/** Artikel-Blitz: Nomen nacheinander, je 10 Sekunden für der, die oder das. */
function ArticleBlitz({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const [running, setRunning] = useState(false);
  const [k, setK] = useState(0);
  const [picks, setPicks] = useState<string[]>([]);
  const [left, setLeft] = useState(BLITZ_MS);
  const solution = ex.answer.split(MATCH_SEP);

  useEffect(() => {
    setRunning(false);
    setK(0);
    setPicks([]);
    setLeft(BLITZ_MS);
  }, [ex.id]);

  const pick = useCallback(
    (a: string) => {
      if (picks.length !== k) return;
      const next = [...picks, a];
      setPicks(next);
      if (next.length === ex.options.length) {
        setRunning(false);
        onAnswer(next.join(MATCH_SEP));
      } else {
        setK(next.length);
        setLeft(BLITZ_MS);
      }
    },
    [k, picks, ex.options.length, onAnswer],
  );

  useEffect(() => {
    if (!running) return;
    const started = Date.now();
    const id = setInterval(() => {
      const rest = BLITZ_MS - (Date.now() - started);
      setLeft(Math.max(0, rest));
      if (rest <= 0) pick("–");
    }, 100);
    return () => clearInterval(id);
  }, [running, k, pick]);

  if (locked)
    return (
      <ul className="mt-5 grid gap-2 sm:grid-cols-2" data-article-result>
        {ex.options.map((noun, i) => {
          const ok = picks[i] === solution[i];
          return (
            <li key={noun} className={`flex items-baseline justify-between gap-3 rounded-2xl px-4 py-2.5 ${ok ? "bg-mint-soft" : "bg-coral-soft"}`}>
              <span className="font-display text-lg font-bold">{solution[i]} {noun}</span>
              <span className="text-sm text-ink-soft">{ok ? "✓" : `✗ ${picks[i] ?? "–"}`}</span>
            </li>
          );
        })}
      </ul>
    );

  if (!running)
    return (
      <div className="mt-5 rounded-2xl border border-ink/10 bg-sun-soft p-6 text-center" data-article-start>
        <p className="text-lg">{t("blitzIntro", { n: ex.options.length })}</p>
        <button type="button" className="btn btn-primary mt-4" onClick={() => setRunning(true)}>⚡ {t("blitzStart")}</button>
      </div>
    );

  return (
    <div className="mt-5 text-center" data-article-play>
      <p className="text-sm font-bold text-ink-soft">{t("blitzCount", { n: k + 1, total: ex.options.length })}</p>
      <div className="mx-auto mt-2 h-2 max-w-sm rounded-full bg-cream">
        <div className={`h-2 rounded-full ${left < 3000 ? "bg-coral" : "bg-mint"}`} style={{ width: `${(left / BLITZ_MS) * 100}%` }} />
      </div>
      <p className="mt-6 font-display text-5xl font-bold" data-noun>{ex.options[k]}</p>
      {ex.right?.[k] && <p className="mt-1 text-ink-soft">{ex.right[k]}</p>}
      <div className="mt-6 grid grid-cols-3 gap-3">
        {ARTICLES.map((a) => (
          <button key={a} type="button" data-art={a} onClick={() => pick(a)} className={`btn btn-light !rounded-2xl !py-4 font-display text-2xl ${ARTICLE_COLORS[a]}`}>
            {a}
          </button>
        ))}
      </div>
    </div>
  );
}

const SORT_COLORS = ["bg-sky-soft", "bg-coral-soft", "bg-mint-soft"];

/** Kategorien sortieren: Wort antippen (oder ziehen) und in eine Spalte legen. Antwort = Spalten-Nummer je Wort. */
function SortBoard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const cats = ex.right ?? [];
  const [place, setPlace] = useState<(number | null)[]>(() => ex.options.map(() => null));
  const [sel, setSel] = useState<number | null>(null);
  const solution = ex.answer.split(MATCH_SEP).map(Number);

  useEffect(() => {
    setPlace(ex.options.map(() => null));
    setSel(null);
  }, [ex.id, ex.options]);

  const drop = (c: number, w = sel) => {
    if (locked || w === null) return;
    setPlace((p) => p.map((x, i) => (i === w ? c : x)));
    setSel(null);
  };
  const chip = (w: number, inCol: boolean) => {
    const ok = locked && place[w] === solution[w];
    return (
      <button
        key={w}
        type="button"
        draggable={!locked}
        onDragStart={(e) => e.dataTransfer.setData("text/plain", String(w))}
        disabled={locked}
        data-sw={w}
        onClick={(e) => {
          if (inCol && sel !== null) return; // ausgewähltes Wort in diese Spalte legen
          e.stopPropagation();
          if (inCol) setPlace((p) => p.map((x, i) => (i === w ? null : x)));
          else setSel(sel === w ? null : w);
        }}
        className={`rounded-xl border border-ink/10 px-3 py-1.5 font-semibold ${
          locked ? (ok ? "bg-mint-soft" : "bg-coral-soft") : inCol ? "bg-paper" : sel === w ? "bg-sun ring-2 ring-ink" : "bg-paper hover:bg-sun-soft"
        }`}
      >
        {ex.options[w]}
        {locked && !ok && <span className="ml-1 text-xs text-ink-soft">→ {cats[solution[w]]}</span>}
      </button>
    );
  };

  return (
    <div className="mt-5" data-sort>
      <p className="text-sm text-ink-soft">{t("sortHelp")}</p>
      {!locked && (
        <div className="mt-3 flex min-h-12 flex-wrap gap-2">{ex.options.map((_, w) => (place[w] === null ? chip(w, false) : null))}</div>
      )}
      <div className={`mt-4 grid gap-3 ${cats.length === 3 ? "sm:grid-cols-3" : "grid-cols-2"}`}>
        {cats.map((c, ci) => (
          <div
            key={c}
            data-col={ci}
            onClick={() => drop(ci)}
            onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              drop(ci, Number(e.dataTransfer.getData("text/plain")));
            }}
            className={`min-h-32 min-w-0 cursor-pointer rounded-2xl border-2 border-dashed border-ink/30 p-3 ${SORT_COLORS[ci % 3]} ${sel !== null ? "ring-2 ring-sun" : ""}`}
          >
            <p className="font-display text-base font-bold break-words hyphens-auto sm:text-lg">{c}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              {ex.options.map((_, w) => (place[w] === ci ? chip(w, true) : null))}
            </div>
          </div>
        ))}
      </div>
      {!locked && (
        <div className="mt-5 flex gap-3">
          <button className="btn btn-primary" disabled={place.some((p) => p === null)} onClick={() => onAnswer(place.map(String).join(MATCH_SEP))}>
            {t("check")}
          </button>
          <button className="btn btn-light" disabled={place.every((p) => p === null)} onClick={() => setPlace(ex.options.map(() => null))}>
            {t("clear")}
          </button>
        </div>
      )}
    </div>
  );
}

/** Wortbildung: Bausteine in der richtigen Reihenfolge antippen; Ablenker bleiben liegen. */
function BuildBoard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const [picked, setPicked] = useState<number[]>([]);
  useEffect(() => setPicked([]), [ex.id]);
  return (
    <div className="mt-5" data-build>
      <p className="rounded-2xl border border-ink/10 bg-cream p-4 text-lg">
        <span className="text-sm font-bold text-ink-soft">{t("buildMeaning")}: </span>
        {ex.sentence}
      </p>
      <p className="mt-4 text-sm text-ink-soft">{t("buildHelp")}</p>
      <div className="mt-3 flex min-h-16 flex-wrap items-center gap-2 rounded-2xl border-2 border-dashed border-ink/50 bg-cream p-3">
        {picked.map((i, n) => (
          <span key={i} className="flex items-center gap-2">
            {n > 0 && <span className="font-bold text-ink-soft">+</span>}
            <button disabled={locked} onClick={() => setPicked(picked.filter((p) => p !== i))} className="rounded-xl border border-ink/10 bg-sun px-3 py-1.5 font-semibold">
              {ex.options[i]}
            </button>
          </span>
        ))}
        {locked && <span className="ml-2 font-display text-xl font-bold">= {ex.hint}</span>}
      </div>
      {!locked && (
        <>
          <div className="mt-3 flex flex-wrap gap-2">
            {ex.options.map((w, i) =>
              picked.includes(i) ? null : (
                <button key={i} data-piece={i} onClick={() => setPicked([...picked, i])} className="rounded-xl border border-ink/10 bg-paper px-3 py-1.5 font-semibold hover:bg-sun-soft">
                  {w}
                </button>
              ),
            )}
          </div>
          <div className="mt-5 flex gap-3">
            <button className="btn btn-primary" disabled={picked.length < 2} onClick={() => onAnswer(picked.map((i) => ex.options[i]).join(BUILD_SEP))}>
              {t("check")}
            </button>
            <button className="btn btn-light" onClick={() => setPicked([])} disabled={picked.length === 0}>
              {t("clear")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

const PERSONS = ["ich", "du", "er/sie/es", "wir", "ihr", "sie/Sie"];

/** Konjugation: Tabelle mit 6 Personen, 3 Formen sind leer und werden getippt. */
function ConjugateBoard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const blanks = ex.options.flatMap((o, i) => (o === "" ? [i] : []));
  const solution = ex.answer.split(MATCH_SEP);
  const [vals, setVals] = useState<string[]>(() => blanks.map(() => ""));
  const first = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setVals(ex.options.filter((o) => o === "").map(() => ""));
    first.current?.focus();
  }, [ex.id, ex.options]);
  const submit = () => onAnswer(vals.map((v) => v.trim()).join(MATCH_SEP));
  const complete = vals.every((v) => v.trim());
  return (
    <form
      className="mt-5"
      data-conjugate
      onSubmit={(e) => {
        e.preventDefault();
        if (complete && !locked) submit();
      }}
    >
      <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1">
        <p className="font-display text-3xl font-bold">{ex.sentence}</p>
        <span className="rounded-full bg-sun-soft px-3 py-0.5 text-sm font-bold">{t("conjugateTense")}: {ex.hint}</span>
      </div>
      <div className="mt-4 grid gap-2 sm:grid-cols-2">
        {ex.options.map((form, i) => {
          const b = blanks.indexOf(i);
          const ok = b >= 0 && locked ? grade({ kind: "conjugate", answer: solution[b], alternatives: [] }, vals[b] ?? "") !== "wrong" : true;
          return (
            <label key={i} className="flex min-w-0 items-center gap-3 rounded-2xl border border-ink/10 bg-cream px-4 py-2">
              <span className="w-20 shrink-0 text-sm font-bold text-ink-soft">{PERSONS[i]}</span>
              {b < 0 ? (
                <span className="font-display text-lg font-semibold">{form}</span>
              ) : (
                <span className="flex min-w-0 flex-1 flex-col">
                  <input
                    ref={b === 0 ? first : undefined}
                    value={vals[b] ?? ""}
                    disabled={locked}
                    onChange={(e) => setVals(vals.map((v, k) => (k === b ? e.target.value : v)))}
                    autoCapitalize="off"
                    autoComplete="off"
                    spellCheck={false}
                    data-conj-input={b}
                    className={`min-h-10 w-full min-w-0 rounded-xl border-2 px-3 font-display text-lg outline-none focus:border-ink ${
                      locked ? (ok ? "border-mint bg-mint-soft" : "border-coral bg-coral-soft") : "border-ink/20 bg-paper"
                    }`}
                  />
                  {locked && !ok && <span className="mt-1 text-sm font-bold">→ {solution[b]}</span>}
                </span>
              )}
            </label>
          );
        })}
      </div>
      {!locked && (
        <div className="mt-5 flex gap-3">
          <button type="submit" className="btn btn-primary" disabled={!complete}>
            {t("check")}
          </button>
        </div>
      )}
    </form>
  );
}

/** Buchstabensalat: Buchstaben antippen, bis das Wort steht. */
function ScrambleBoard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const [picked, setPicked] = useState<number[]>([]);
  useEffect(() => setPicked([]), [ex.id]);
  const word = picked.map((i) => ex.options[i]).join("");
  const right = word === ex.answer.toLowerCase();
  return (
    <div className="mt-5" data-scramble>
      <p className="rounded-2xl border border-ink/10 bg-cream p-4 text-lg">
        <span className="text-sm font-bold text-ink-soft">{t("scrambleMeaning")}: </span>
        {ex.hint}
      </p>
      <p className="mt-4 text-sm text-ink-soft">{t("scrambleHelp")}</p>
      <div className="mt-3 flex min-h-16 flex-wrap items-center gap-1.5 rounded-2xl border-2 border-dashed border-ink/50 bg-cream p-3">
        {ex.sentence && <span className="mr-2 font-display text-xl font-bold text-ink-soft">{ex.sentence}</span>}
        {picked.map((i) => (
          <button
            key={i}
            type="button"
            disabled={locked}
            onClick={() => setPicked(picked.filter((p) => p !== i))}
            className={`flex h-11 w-9 items-center justify-center rounded-xl border border-ink/10 font-display text-xl font-bold ${locked ? (right ? "bg-mint-soft" : "bg-coral-soft") : "bg-sun"}`}
          >
            {ex.options[i]}
          </button>
        ))}
        {locked && !right && <span className="ml-2 font-display text-xl font-bold">→ {ex.answer}</span>}
      </div>
      {!locked && (
        <>
          <div className="mt-3 flex flex-wrap gap-1.5">
            {ex.options.map((l, i) =>
              picked.includes(i) ? (
                <span key={i} className="h-11 w-9 rounded-xl border border-dashed border-ink/15" />
              ) : (
                <button
                  key={i}
                  type="button"
                  data-letter={i}
                  onClick={() => setPicked([...picked, i])}
                  className="flex h-11 w-9 items-center justify-center rounded-xl border border-ink/10 bg-paper font-display text-xl font-bold shadow-sm hover:bg-sun-soft"
                >
                  {l}
                </button>
              ),
            )}
          </div>
          <div className="mt-5 flex gap-3">
            <button className="btn btn-primary" disabled={picked.length !== ex.options.length} onClick={() => onAnswer(word)}>
              {t("check")}
            </button>
            <button className="btn btn-light" onClick={() => setPicked([])} disabled={picked.length === 0}>
              {t("clear")}
            </button>
          </div>
        </>
      )}
    </div>
  );
}

/** Zahlen hören: Milly sagt eine Zahl, einen Preis oder eine Uhrzeit, man schreibt sie mit Ziffern. */
function NumbersCard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const [given, setGiven] = useState("");
  useEffect(() => setGiven(""), [ex.id]);
  return (
    <div data-numbers>
      <SpeakButtons text={ex.sentence} reveal={locked} />
      <p className="mt-3 text-sm text-ink-soft">{t("numbersHelp")}</p>
      <form
        className="mt-3 flex flex-col gap-3 sm:flex-row"
        onSubmit={(e) => {
          e.preventDefault();
          if (given.trim() && !locked) onAnswer(given.trim());
        }}
      >
        <input
          value={given}
          disabled={locked}
          onChange={(e) => setGiven(e.target.value)}
          inputMode="decimal"
          autoComplete="off"
          placeholder={t("numbersPlaceholder")}
          className="min-w-0 flex-1 rounded-2xl border border-ink/10 bg-cream px-4 py-3 font-display text-2xl outline-none focus:bg-paper focus:ring-4 focus:ring-sun"
          data-numbers-input
        />
        {!locked && (
          <button className="btn btn-primary" disabled={!given.trim()}>
            {t("check")}
          </button>
        )}
      </form>
    </div>
  );
}

/** Fall erkennen: der Satzteil in [eckigen Klammern] wird markiert, darunter die Fälle zur Auswahl. */
function CasesCard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const [given, setGiven] = useState("");
  useEffect(() => setGiven(""), [ex.id]);
  const m = /^(.*)\[(.+)\](.*)$/.exec(ex.sentence);
  return (
    <div data-cases>
      <p className="mt-5 font-display text-2xl font-bold leading-snug sm:text-3xl">
        {m ? (
          <>
            {m[1]}
            <mark className="rounded-lg bg-sun px-1.5 text-ink">{m[2]}</mark>
            {m[3]}
          </>
        ) : (
          ex.sentence
        )}
      </p>
      <div className="mt-5 grid grid-cols-2 gap-3">
        {ex.options.map((o) => {
          const state = !locked ? "" : o === ex.answer ? "bg-mint-soft" : o === given ? "bg-coral-soft" : "opacity-60";
          return (
            <button
              key={o}
              type="button"
              disabled={locked}
              data-case={o}
              onClick={() => {
                setGiven(o);
                onAnswer(o);
              }}
              className={`btn btn-light !rounded-2xl whitespace-normal ${state}`}
            >
              {o}
            </button>
          );
        })}
      </div>
    </div>
  );
}
