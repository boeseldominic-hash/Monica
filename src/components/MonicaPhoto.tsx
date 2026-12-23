import Image from "next/image";

/**
 * Monicas Foto als schräges Sofortbild (Polaroid) mit Klebestreifen und handschriftlicher Unterschrift.
 * Die Infokarte steht unter dem Bild, damit kein Text das Foto verdeckt (Wunsch Dominic 2026-12-23).
 */
export function MonicaPhoto({ label, src, tags }: { label: string; src?: string; tags?: [string, string] }) {
  return (
    <div className="relative flex flex-col">
      <div className="relative mx-auto w-[86%] pt-3">
        {/* zweite Karte dahinter */}
        <div aria-hidden className="absolute inset-x-4 bottom-2 top-6 rotate-[7deg] rounded-lg bg-mint-soft" />
        <div className="relative -rotate-[4deg] rounded-lg bg-paper p-3 pb-0 shadow-[0_30px_50px_-28px_rgb(28_27_58/0.5)] sm:p-4 sm:pb-0">
          <div className="relative aspect-[9/10] overflow-hidden rounded-[3px] bg-sun-soft">
            {src ? (
              <Image src={src} alt={label} fill sizes="(min-width: 768px) 24rem, 80vw" className="object-cover object-[50%_20%]" priority />
            ) : (
              <div className="flex h-full items-center justify-center text-sm font-semibold">{label}</div>
            )}
          </div>
          <p className="py-3 text-center font-script text-3xl font-bold sm:py-4 sm:text-4xl">¡Hola! Ich bin Monica</p>
        </div>
        {/* Klebestreifen */}
        <div aria-hidden className="absolute left-1/2 top-0 h-8 w-28 -translate-x-1/2 -rotate-[8deg] bg-sun/85" />
      </div>
      {tags && (
        <p className="mt-6 self-end rotate-[3deg] rounded-2xl bg-ink px-4 py-3 text-sm font-semibold leading-snug text-white">
          {tags[0]}
          <br />
          <span className="text-sun">{tags[1]}</span>
        </p>
      )}
    </div>
  );
}
