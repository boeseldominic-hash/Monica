import Image from "next/image";

/**
 * Platzhalter, bis echte Fotos von Monica da sind.
 * Foto als public/monica.jpg ablegen und `src="/monica.jpg"` übergeben.
 */
export function MonicaPhoto({ label, src }: { label: string; src?: string }) {
  return (
    <div className="relative">
      <div className="absolute -right-4 -top-4 h-full w-full rounded-[2rem] border-2 border-ink bg-coral" aria-hidden />
      <div className="relative aspect-[4/5] overflow-hidden rounded-[2rem] border-2 border-ink bg-sun">
        {src ? (
          <Image src={src} alt={label} fill className="object-cover" priority />
        ) : (
          <div className="flex h-full flex-col-reverse items-center justify-center gap-4 bg-[radial-gradient(circle_at_50%_38%,var(--color-sun-soft)_0,var(--color-sun)_55%,#ffb21f_100%)]">
            <svg viewBox="0 0 120 120" className="w-1/2 opacity-80" aria-hidden>
              <circle cx="60" cy="44" r="24" fill="var(--color-ink)" opacity="0.85" />
              <path d="M16 118c4-30 22-44 44-44s40 14 44 44" fill="var(--color-ink)" opacity="0.85" />
            </svg>
            <span className="rounded-full border-2 border-dashed border-ink bg-paper/70 px-3 py-1 font-pixel text-sm">{label}</span>
          </div>
        )}
      </div>
      <span className="absolute -left-5 top-8 rotate-[-10deg] rounded-xl border-2 border-ink bg-mint px-3 py-1 font-pixel text-sm shadow-[2px_2px_0_0_var(--color-ink)]">
        MX → DE
      </span>
      <span className="absolute -right-6 top-1/2 rotate-[8deg] animate-wiggle rounded-xl border-2 border-ink bg-paper px-3 py-1 font-display text-sm font-bold shadow-[2px_2px_0_0_var(--color-ink)]">
        A1 · A2 · B1 · B2 · C1 · C2
      </span>
    </div>
  );
}
