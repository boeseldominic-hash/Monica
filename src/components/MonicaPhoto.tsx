import Image from "next/image";

/**
 * Platzhalter, bis echte Fotos von Monica da sind.
 * Freigestelltes Foto (transparenter Hintergrund) als public/monica.webp.
 */
export function MonicaPhoto({ label, src }: { label: string; src?: string }) {
  return (
    <div className="relative">
      <div className="tile tile-salmon p-4 sm:p-5">
        <div className="relative aspect-[4/5] overflow-hidden rounded-[1.3rem] bg-sun">
          <div className="absolute left-1/2 top-[38%] aspect-square w-[85%] -translate-x-1/2 -translate-y-1/2 rounded-full bg-sun-soft/70" aria-hidden />
          {src ? (
            <Image src={src} alt={label} fill sizes="(min-width: 768px) 28rem, 90vw" className="object-cover object-top" priority />
          ) : (
            <div className="relative flex h-full items-center justify-center">
              <span className="rounded-full bg-paper/70 px-3 py-1 text-sm font-semibold">{label}</span>
            </div>
          )}
        </div>
        <span className="pill-glass absolute left-8 top-8 !bg-paper/85 !text-ink">MX → DE</span>
        <p className="pt-4 text-right font-display text-lg font-semibold">¡Hola! Ich bin Monica</p>
      </div>
      <span className="absolute -right-5 top-1/2 rotate-[6deg] animate-wiggle rounded-full bg-paper px-3.5 py-1.5 font-display text-sm font-bold shadow-[var(--shadow-pop)]">
        A1 · A2 · B1 · B2 · C1 · C2
      </span>
    </div>
  );
}
