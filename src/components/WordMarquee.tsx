const WORDS = ["Fernweh", "Gemütlichkeit", "Ohrwurm", "Feierabend", "Kummerspeck", "Schnapsidee", "Fingerspitzengefühl", "Zungenbrecher", "Wanderlust", "Weltschmerz"];

export function WordMarquee() {
  const row = [...WORDS, ...WORDS];
  return (
    <div className="overflow-hidden border-y-2 border-ink bg-ink py-4 text-cream" aria-hidden>
      <div className="flex w-max animate-marquee gap-10 whitespace-nowrap font-display text-2xl font-bold">
        {row.map((w, i) => (
          <span key={i} className="flex items-center gap-10">
            {w}
            <span className={`inline-block h-3 w-3 ${["bg-coral", "bg-sun", "bg-mint", "bg-sky"][i % 4]}`} />
          </span>
        ))}
      </div>
    </div>
  );
}
