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
        <p className="pt-4 text-right font-display text-lg font-semibold">¡Hola! Ich bin Monica</p>
      </div>
    </div>
  );
}
