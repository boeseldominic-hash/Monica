/**
 * Wortkarten, die sich von selbst umdrehen: vorne das deutsche Wort, hinten Bausteine + Bedeutung.
 * Jede Karte hat 3 Wörter; das Wort wechselt immer dann, wenn die jeweilige Seite gerade verdeckt ist.
 * Reines CSS (Zyklus 9 s pro Drehung, 27 s für alle drei Wörter), damit es auch in der statischen Vorschau läuft.
 */
type L = "es" | "de" | "en";
type Word = { art: string; word: string; mean: Record<L, string>; parts: Record<L, string> };

const w = (art: string, word: string, de: string, es: string, en: string, mde: string, mes: string, men: string): Word =>
  ({ art, word, parts: { de, es, en }, mean: { de: mde, es: mes, en: men } });

const CARDS: { tile: string; soft: string; words: Word[] }[] = [
  { tile: "tile-salmon", soft: "bg-coral-soft", words: [
    w("das", "Fernweh", "fern + Weh", "lejos + dolor", "far + ache", "Sehnsucht nach fernen Orten", "ganas de viajar muy lejos", "a longing for faraway places"),
    w("die", "Schnapsidee", "Schnaps + Idee", "aguardiente + idea", "schnapps + idea", "eine verrückte Idee", "una idea loca", "a crazy idea"),
    w("das", "Luftschloss", "Luft + Schloss", "aire + castillo", "air + castle", "ein Traum, der nie wahr wird", "un sueño imposible", "a pipe dream"),
  ] },
  { tile: "tile-teal", soft: "bg-mint-soft", words: [
    w("der", "Ohrwurm", "Ohr + Wurm", "oreja + gusano", "ear + worm", "ein Lied, das im Kopf hängen bleibt", "una canción que no sale de tu cabeza", "a song stuck in your head"),
    w("das", "Kopfkino", "Kopf + Kino", "cabeza + cine", "head + cinema", "Bilder, die man sich im Kopf ausmalt", "imaginar escenas en tu mente", "the movie playing in your head"),
    w("der", "Zugzwang", "Zug + Zwang", "jugada + obligación", "move + compulsion", "Druck, handeln zu müssen", "la presión de tener que actuar", "pressure to make a move"),
  ] },
  { tile: "tile-peri", soft: "bg-sky-soft", words: [
    w("der", "Feierabend", "Feier + Abend", "fiesta + tarde", "party + evening", "die Zeit nach der Arbeit", "el momento en que termina el trabajo", "the moment work is over"),
    w("der", "Treppenwitz", "Treppe + Witz", "escalera + chiste", "stairs + joke", "die gute Antwort, die einem zu spät einfällt", "la respuesta perfecta que se te ocurre tarde", "the perfect comeback you think of too late"),
    w("die", "Wanderlust", "wandern + Lust", "caminar + ganas", "hike + desire", "Lust aufs Reisen und Entdecken", "ganas de salir a explorar", "the urge to go out and explore"),
  ] },
  { tile: "tile-sun", soft: "bg-sun-soft", words: [
    w("der", "Kummerspeck", "Kummer + Speck", "pena + tocino", "grief + bacon", "Gewicht vom Frustessen", "los kilos que subes por tristeza", "weight gained from comfort eating"),
    w("das", "Fremdschämen", "fremd + schämen", "ajeno + avergonzarse", "other + be ashamed", "sich für andere schämen", "sentir vergüenza ajena", "cringing for someone else"),
    w("der", "Weltschmerz", "Welt + Schmerz", "mundo + dolor", "world + pain", "Traurigkeit über den Zustand der Welt", "tristeza por cómo está el mundo", "sadness about the state of the world"),
  ] },
];

const TITLE: Record<L, [string, string]> = {
  es: ["Palabras que solo existen en alemán", "Mira cómo se arman. Así se aprende alemán de verdad."],
  de: ["Wörter, die es nur auf Deutsch gibt", "Schau, wie sie gebaut sind. So lernt man Deutsch wirklich."],
  en: ["Words only German has", "See how they're built. That's how German really clicks."],
};

const CYCLE = 9; // Sekunden pro Drehung
const STAGGER = 1.2;
/** Negative Verzögerung, damit Wort k ab Sekunde `start` (modulo 27) sichtbar ist. */
const delay = (start: number) => `${(((start % (3 * CYCLE)) + 3 * CYCLE) % (3 * CYCLE)) - 3 * CYCLE}s`;

export function FlipWords({ locale }: { locale: string }) {
  const l = (["es", "de", "en"].includes(locale) ? locale : "es") as L;
  return (
    <section className="mx-auto max-w-6xl px-5 pt-16">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <h2 className="font-display text-3xl font-semibold leading-tight sm:text-4xl">{TITLE[l][0]}</h2>
        <p className="max-w-sm text-ink-soft">{TITLE[l][1]}</p>
      </div>
      <div className="mt-8 grid grid-cols-2 gap-4 lg:grid-cols-4">
        {CARDS.map((c, i) => {
          const cd = i * STAGGER;
          return (
            <div key={c.tile} className="flip-card h-44 sm:h-52" tabIndex={0}>
              <div className="flip-inner" style={{ animationDelay: `${cd}s` }}>
                <div className={`flip-face tile ${c.tile}`}>
                  {c.words.map((wd, k) => (
                    // Vorderseite: Wechsel bei Sekunde 6 der Drehung (Karte zeigt da die Rückseite)
                    <div key={wd.word} className="flip-word flex flex-col justify-between p-4 sm:p-5" style={{ animationDelay: delay(k * CYCLE - 3 + cd) }} aria-hidden={k > 0}>
                      <span className="pill-glass self-start text-sm font-bold">{wd.art}</span>
                      <span className="font-display text-[1.3rem] font-semibold leading-none sm:text-[2.05rem]">{wd.word}</span>
                    </div>
                  ))}
                </div>
                <div className={`flip-face flip-back ${c.soft}`}>
                  {c.words.map((wd, k) => (
                    // Rückseite: Wechsel bei Sekunde 1 der Drehung (Karte zeigt da die Vorderseite)
                    <div key={wd.word} className="flip-word flex flex-col justify-between p-4 sm:p-5" style={{ animationDelay: delay(k * CYCLE + 1 + cd) }} aria-hidden>
                      <span>
                        <span className="block font-display text-xl font-semibold">{wd.parts.de}</span>
                        {l !== "de" && <span className="text-sm font-bold text-ink-soft">= {wd.parts[l]}</span>}
                      </span>
                      <span className="text-lg font-semibold leading-snug sm:text-xl">{wd.mean[l]}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
