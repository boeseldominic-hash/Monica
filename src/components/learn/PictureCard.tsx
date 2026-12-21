"use client";

import { useEffect, useRef, useState } from "react";
import { useTranslations } from "next-intl";
import { pictureMode, pictureSrc, type Exercise } from "@/lib/exercises/types";

/** Bildübung: Bild → Wort wählen (w), Wort → Bild wählen (b) oder Bild → Wort tippen (t). Bilder: OpenMoji. */
export function PictureCard({ ex, locked, onAnswer }: { ex: Exercise; locked: boolean; onAnswer: (given: string) => void }) {
  const t = useTranslations("learn");
  const mode = pictureMode(ex.id);
  const [given, setGiven] = useState("");
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => {
    setGiven("");
    if (mode === "t") inputRef.current?.focus();
  }, [ex.id, mode]);

  const pick = (o: string) => {
    setGiven(o);
    onAnswer(o);
  };
  const state = (o: string) => (!locked ? "" : o === ex.answer ? "bg-mint-soft" : o === given ? "bg-coral-soft" : "opacity-60");

  return (
    <div className="mt-5" data-picture={mode}>
      {mode !== "b" && ex.image && (
        <div className="mx-auto flex w-fit justify-center rounded-3xl border border-ink/10 bg-cream p-4">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={pictureSrc(ex.image)} alt="" width={160} height={160} className="h-36 w-36 sm:h-40 sm:w-40" draggable={false} />
        </div>
      )}
      {mode === "b" && <p className="text-center font-display text-3xl font-bold sm:text-4xl">{ex.sentence}</p>}

      {mode === "w" && (
        <div className="mt-6 grid gap-3 sm:grid-cols-2">
          {ex.options.map((o) => (
            <button key={o} disabled={locked} data-pic-option={o} onClick={() => pick(o)} className={`btn btn-light justify-center !rounded-2xl text-lg ${state(o)}`}>
              {o}
            </button>
          ))}
        </div>
      )}

      {mode === "b" && (
        <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
          {ex.options.map((o, i) => (
            <button
              key={o}
              disabled={locked}
              data-pic-option={o}
              aria-label={`${i + 1}`}
              onClick={() => pick(o)}
              className={`flex flex-col items-center gap-1 rounded-2xl border-2 border-ink/10 p-3 transition ${locked ? state(o) || "bg-paper" : "bg-paper hover:bg-sun-soft"}`}
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={pictureSrc(ex.pictures?.[i] ?? "")} alt="" width={96} height={96} className="h-20 w-20 sm:h-24 sm:w-24" draggable={false} />
              <span className={`text-sm font-semibold ${locked ? "" : "invisible"}`}>{o}</span>
            </button>
          ))}
        </div>
      )}

      {mode === "t" && (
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
            placeholder={t("pictureTypeHere")}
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
    </div>
  );
}
