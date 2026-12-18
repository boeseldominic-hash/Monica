import { getLocale, getTranslations } from "next-intl/server";
import { PREPLY_STATS, TESTIMONIALS } from "@/content/testimonials";
import { Reveal } from "@/components/Reveal";

const COLORS = ["bg-mint-soft", "bg-sun-soft", "bg-sky-soft", "bg-coral-soft"];
const DOTS = ["bg-mint", "bg-sun", "bg-sky", "bg-coral"];

/** Echte Bewertungen von Schülern (wörtlich, Spanisch) mit Kennzahlen. Ohne Einträge unsichtbar. */
export async function Testimonials() {
  if (!TESTIMONIALS.length) return null;
  const t = await getTranslations("reviews");
  const locale = await getLocale();
  const fmt = new Intl.NumberFormat(locale);
  const date = (d: string) => new Date(`${d}T12:00:00`).toLocaleDateString(locale, { month: "long", year: "numeric" });
  const stats = [
    { value: fmt.format(PREPLY_STATS.lessons), label: t("lessonsLabel") },
    { value: `${new Intl.NumberFormat(locale, { minimumFractionDigits: 1 }).format(PREPLY_STATS.rating)} ★`, label: t("reviewsLabel", { n: PREPLY_STATS.reviews }) },
  ];
  return (
    <section id="reviews" className="scroll-mt-20" data-reviews>
      <div className="mx-auto max-w-6xl px-5 pb-24">
        <Reveal>
          <div className="max-w-2xl">
            <span className="inline-block rounded-full bg-sun-soft px-3.5 py-1 text-sm font-bold">{t("kicker")}</span>
            <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] sm:text-5xl">{t("title")}</h2>
            <p className="mt-4 text-lg text-ink-soft">{t("subtitle")}</p>
          </div>
        </Reveal>
        <div className="mt-10 grid gap-4 sm:grid-cols-2">
          {stats.map((s, i) => (
            <Reveal key={s.label} delay={i * 0.06}>
              <div className="card flex h-full items-center gap-4 p-5">
                <span className={`h-3 w-3 shrink-0 rounded-full ${DOTS[i]}`} aria-hidden />
                <div>
                  <p className="font-display text-3xl font-bold">{s.value}</p>
                  <p className="text-ink-soft">{s.label}</p>
                </div>
              </div>
            </Reveal>
          ))}
        </div>
        <details className="reviews-more group mt-8" data-reviews-more>
          <summary className="btn btn-primary cursor-pointer list-none [&::-webkit-details-marker]:hidden" data-reviews-toggle>
            <span className="group-open:hidden">{t("showAll", { n: TESTIMONIALS.length })}</span>
            <span className="hidden group-open:inline">{t("hideAll")}</span>
          </summary>
          <div className="mt-8 columns-1 gap-5 md:columns-2 lg:columns-3">
            {TESTIMONIALS.map((r, i) => (
              <figure key={i} style={{ ["--i" as string]: i }} className={`review-pop mb-5 break-inside-avoid rounded-[1.6rem] p-6 ${COLORS[i % COLORS.length]}`} data-review>
                <p className="text-lg tracking-wider text-ink" aria-label={t("stars", { n: r.stars })}>{"★".repeat(r.stars)}</p>
                <blockquote className="mt-3 text-lg leading-relaxed" lang="es">«{r.text}»</blockquote>
                <figcaption className="mt-4 flex items-center gap-3">
                  <span className="grid h-10 w-10 place-items-center rounded-full bg-paper font-display font-bold" aria-hidden>{r.name ? r.name.charAt(0) : "★"}</span>
                  <span>
                    <span className="block font-display font-semibold">{r.name || t("student")}</span>
                    <span className="block text-sm text-ink-soft">{date(r.date)}</span>
                  </span>
                </figcaption>
              </figure>
            ))}
          </div>
        </details>
      </div>
    </section>
  );
}
