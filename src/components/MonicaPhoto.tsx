import Image from "next/image";

/**
 * Platzhalter, bis echte Fotos von Monica da sind.
 * Freigestelltes Foto (transparenter Hintergrund) als public/monica.webp.
 */
export function MonicaPhoto({ label, src }: { label: string; src?: string }) {
  return (
    <div className="relative">
      <div className="absolute -right-4 -top-4 h-full w-full rounded-[2rem] border border-ink/15 bg-coral" aria-hidden />
      {/* Rahmen: helles Passepartout mit dicker Kontur, innen Sonnenhintergrund für das freigestellte Foto */}
      <div className="relative rounded-[2rem] border-[3px] border-ink bg-paper p-3 sm:p-4">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.4rem] border border-ink/15 bg-sun">
          <div
            className="absolute inset-0 opacity-60"
            style={{ background: "repeating-conic-gradient(from 0deg at 50% 45%, #ffd56b 0deg 10deg, transparent 10deg 20deg)" }}
            aria-hidden
          />
          <div className="absolute inset-0 bg-[radial-gradient(circle_at_50%_40%,var(--color-sun-soft)_0,transparent_60%)]" aria-hidden />
          {src ? (
            <Image src={src} alt={label} fill sizes="(min-width: 768px) 28rem, 90vw" className="object-cover object-top" priority />
          ) : (
            <div className="relative flex h-full flex-col-reverse items-center justify-center gap-4">
              <svg viewBox="0 0 120 120" className="w-1/2 opacity-80" aria-hidden>
                <circle cx="60" cy="44" r="24" fill="var(--color-ink)" opacity="0.85" />
                <path d="M16 118c4-30 22-44 44-44s40 14 44 44" fill="var(--color-ink)" opacity="0.85" />
              </svg>
              <span className="rounded-full border-2 border-dashed border-ink bg-paper/70 px-3 py-1 font-pixel text-sm">{label}</span>
            </div>
          )}
        </div>
        <p className="pt-3 pr-2 text-right font-pixel text-base sm:pt-4">¡Hola! Ich bin Monica</p>
      </div>
      <span className="absolute -left-5 top-8 rotate-[-10deg] rounded-xl border border-ink/15 bg-mint px-3 py-1 font-pixel text-sm shadow-[2px_2px_0_0_var(--color-ink)]">
        MX → DE
      </span>
      <span className="absolute -right-6 top-1/2 rotate-[8deg] animate-wiggle rounded-xl border border-ink/15 bg-paper px-3 py-1 font-display text-sm font-bold shadow-[2px_2px_0_0_var(--color-ink)]">
        A1 · A2 · B1 · B2 · C1 · C2
      </span>
    </div>
  );
}
