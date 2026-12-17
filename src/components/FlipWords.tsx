/** Wortkarten, die sich von selbst umdrehen: vorne das deutsche Wort, hinten Bedeutung und wörtliche Zerlegung. Reines CSS. */
type L = "es" | "de" | "en";
type Word = { art: string; word: string; mean: Record<L, string>; parts: Record<L, string>; tile: string; soft: string };

const WORDS: Word[] = [
  { art: "das", word: "Fernweh", tile: "tile-salmon", soft: "bg-coral-soft",
    mean: { es: "ganas de viajar muy lejos", de: "Sehnsucht nach fernen Orten", en: "a longing for faraway places" },
    parts: { es: "lejos + dolor", de: "fern + Weh", en: "far + ache" } },
  { art: "der", word: "Ohrwurm", tile: "tile-teal", soft: "bg-mint-soft",
    mean: { es: "una canción que no sale de tu cabeza", de: "ein Lied, das im Kopf hängen bleibt", en: "a song stuck in your head" },
    parts: { es: "oreja + gusano", de: "Ohr + Wurm", en: "ear + worm" } },
  { art: "der", word: "Feierabend", tile: "tile-peri", soft: "bg-sky-soft",
    mean: { es: "el momento en que termina el trabajo", de: "die Zeit nach der Arbeit", en: "the moment work is over" },
    parts: { es: "fiesta + tarde", de: "Feier + Abend", en: "party + evening" } },
  { art: "der", word: "Kummerspeck", tile: "tile-sun", soft: "bg-sun-soft",
    mean: { es: "los kilos que subes por tristeza", de: "Gewicht vom Frustessen", en: "weight gained from comfort eating" },
    parts: { es: "pena + tocino", de: "Kummer + Speck", en: "grief + bacon" } },
];

const TITLE: Record<L, [string, string]> = {
  es: ["Palabras que solo existen en alemán", "Mira cómo se arman. Así se aprende alemán de verdad."],
  de: ["Wörter, die es nur auf Deutsch gibt", "Schau, wie sie gebaut sind. So lernt man Deutsch wirklich."],
  en: ["Words only German has", "See how they're built. That's how German really clicks."],
};

export function FlipWords({ locale }: { locale: string }) {
  const l = (["es", "de", "en"].includes(locale) ? locale : "es") as L;
  return (
    <section className="mx-auto max-w-6xl px-5 pt-16">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{TITLE[l][0]}</h2>
        <p className="max-w-sm text-ink-soft">{TITLE[l][1]}</p>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {WORDS.map((w, i) => (
          <div key={w.word} className="flip-card h-44 sm:h-52" tabIndex={0}>
            <div className="flip-inner" style={{ animationDelay: `${i * 1.2}s` }}>
              <div className={`flip-face tile ${w.tile} flex flex-col justify-between p-4 sm:p-5`}>
                <span className="pill-glass self-start text-sm font-bold">{w.art}</span>
                <span className="font-display text-[1.3rem] font-semibold leading-none sm:text-[2.05rem]">{w.word}</span>
              </div>
              <div className={`flip-face flip-back flex flex-col justify-between p-4 sm:p-5 ${w.soft}`}>
                <span>
                  <span className="block font-display text-xl font-semibold">{w.parts.de}</span>
                  {l !== "de" && <span className="text-sm font-bold text-ink-soft">= {w.parts[l]}</span>}
                </span>
                <span className="text-lg font-semibold leading-snug sm:text-xl">{w.mean[l]}</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
