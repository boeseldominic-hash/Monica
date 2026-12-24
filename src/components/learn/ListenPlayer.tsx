"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

/**
 * Hörtext: der Browser liest den Text mit einer deutschen Stimme vor (Web Speech API, keine Kosten).
 * Der Text selbst erscheint erst, wenn die Frage beantwortet ist.
 */
export function ListenPlayer({ title, text, reveal }: { title: string; text: string; reveal: boolean }) {
  const t = useTranslations("learn.listen");
  const [speaking, setSpeaking] = useState(false);
  const [plays, setPlays] = useState(0);
  const [supported, setSupported] = useState(true);

  useEffect(() => {
    setSupported(typeof window !== "undefined" && "speechSynthesis" in window);
    return () => {
      if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
    };
  }, []);
  // neuer Text: Zähler zurücksetzen, laufende Ausgabe stoppen
  useEffect(() => {
    setPlays(0);
    setSpeaking(false);
    if (typeof window !== "undefined" && "speechSynthesis" in window) window.speechSynthesis.cancel();
  }, [text]);

  const speak = (rate: number) => {
    const synth = window.speechSynthesis;
    synth.cancel();
    const u = new SpeechSynthesisUtterance(text.replace(/\n+/g, " "));
    u.lang = "de-DE";
    u.rate = rate;
    const voice = synth.getVoices().find((v) => v.lang.toLowerCase().startsWith("de"));
    if (voice) u.voice = voice;
    u.onend = () => setSpeaking(false);
    u.onerror = () => setSpeaking(false);
    setSpeaking(true);
    setPlays((n) => n + 1);
    synth.speak(u);
  };
  const stop = () => {
    window.speechSynthesis.cancel();
    setSpeaking(false);
  };

  return (
    <div className="mt-5 rounded-2xl border border-ink/10 bg-sky-soft p-5" data-listen>
      <div className="flex flex-wrap items-center gap-3">
        <span aria-hidden className="grid h-11 w-11 place-items-center rounded-full border border-ink/10 bg-paper text-xl">🎧</span>
        <h3 className="font-display text-xl font-bold">{title}</h3>
      </div>
      {supported ? (
        <div className="mt-4 flex flex-wrap items-center gap-3">
          {speaking ? (
            <button type="button" onClick={stop} className="btn btn-light" data-stop>■ {t("stop")}</button>
          ) : (
            <>
              <button type="button" onClick={() => speak(0.95)} className="btn btn-primary" data-play>▶ {plays ? t("again") : t("play")}</button>
              <button type="button" onClick={() => speak(0.75)} className="btn btn-light" data-slow>{t("slow")}</button>
            </>
          )}
          {plays > 0 && <span className="font-pixel text-sm text-ink-soft">{t("plays", { n: plays })}</span>}
        </div>
      ) : (
        <p className="mt-3 text-sm text-ink-soft">{t("noVoice")}</p>
      )}
      {reveal && (
        <details className="mt-4 rounded-xl border-2 border-ink/30 bg-paper p-4" open>
          <summary className="cursor-pointer py-2 font-semibold">{t("transcript")}</summary>
          {text.split(/\n\s*\n/).map((p, i) => (
            <p key={i} className="mt-2 whitespace-pre-line leading-relaxed" lang="de">{p}</p>
          ))}
        </details>
      )}
    </div>
  );
}
