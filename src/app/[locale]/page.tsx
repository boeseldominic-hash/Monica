import { AskMonica } from "@/components/chat/AskMonica";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { Reveal } from "@/components/Reveal";
import { ExerciseDemo, type Demo } from "@/components/ExerciseDemo";
import { MonicaPhoto } from "@/components/MonicaPhoto";
import { FlipWords } from "@/components/FlipWords";
import { ModuleCards } from "@/components/ModuleCards";
import { CalendarPlan, LaptopLearner, Rocket, VideoCall } from "@/components/Illustrations";
import { pricing } from "@/config/pricing";
import { fmtPrice, priceFor, type Product } from "@/lib/pricing";
import { loadPricing } from "@/lib/pricing-server";
import { Discounted, fill, type Priced, type Tags } from "@/components/PriceTags";
import { bookHref } from "@/config/site";
import { Testimonials } from "@/components/Testimonials";

type Item = { title: string; text: string };
type Level = { code: string; name: string; text: string };
type Faq = { q: string; a: string };

const LEVEL_COLORS = ["bg-mint-soft", "bg-sky-soft", "bg-coral-soft", "bg-sun-soft", "bg-mint-soft", "bg-sky-soft"];
const FEATURE_ICONS = ["∞", "★", "▤", "Aa"];
const FEATURE_COLORS = ["bg-coral-soft", "bg-sun-soft", "bg-mint-soft", "bg-sky-soft"];

function SectionHead({ kicker, title, subtitle, center = false }: { kicker: string; title: string; subtitle?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span className="inline-block rounded-full bg-sun-soft px-3.5 py-1 text-sm font-bold">{kicker}</span>
      <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-ink-soft">{subtitle}</p>}
    </div>
  );
}

/** Preise aus der Datenbank (Monica ändert sie unter /admin/preise), alle 5 Minuten neu. */
export const revalidate = 300;

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  const pr = await loadPricing(null);
  const P = (k: Product) => priceFor(pr, k);
  const tags = { was: t.raw("pricing.was") as string, off: t.raw("pricing.off") as string, per: t.raw("pricing.perLesson") as string };

  const badges = t.raw("hero.badges") as string[];
  const facts = t.raw("about.facts") as Item[];
  const steps = t.raw("method.steps") as Item[];
  const levels = t.raw("levels.items") as Level[];
  const features = t.raw("portal.features") as Item[];
  const faqs = t.raw("faq.items") as Faq[];
  const modules = t.raw("modules.items") as Item[];

  return (
    <>
      <Header />
      <main>
        {/* HERO */}
        <section className="relative overflow-hidden">
          <FloatingChips />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-16 pt-12 md:grid-cols-[1.1fr_1fr] md:pt-16">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full bg-coral-soft px-3.5 py-1.5 text-sm font-bold">
                <span className="h-2 w-2 animate-pulse rounded-full bg-salmon-deep" /> {t("hero.eyebrow")}
              </span>
              <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
                {t("hero.titleA")}{" "}
                <span className="relative inline-block">
                  {t("hero.titleB")}
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden>
                    <path d="M2 9 C 60 2, 120 2, 180 7 S 270 10, 298 4" stroke="var(--color-coral)" strokeWidth="6" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-lg text-ink-soft sm:text-xl">{t("hero.subtitle")}</p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a href={bookHref(locale)} className="btn btn-primary text-lg">
                  {t("hero.cta")} →
                </a>
                <a href="#method" className="btn btn-light text-lg">
                  {t("hero.secondary")}
                </a>
              </div>
              <Link href="/einstufung" className="mt-2 inline-block py-2 font-semibold text-ink-soft underline decoration-coral decoration-2 underline-offset-4 hover:text-ink" data-placement-link>
                {t("placement.teaserTitle")} {t("placement.teaserCta")} →
              </Link>
              <ul className="mt-9 flex flex-wrap gap-2">
                {badges.map((b, i) => (
                  <li key={b} className={`rounded-full px-3.5 py-1.5 text-sm font-semibold ${["bg-mint-soft", "bg-sky-soft", "bg-sun-soft"][i % 3]}`}>
                    {b}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.15} className="relative mx-auto w-full max-w-md">
              <MonicaPhoto label={t("hero.photo")} src="/monica.webp" tags={[t("hero.photoTag1"), t("hero.photoTag2")]} />
              <div className="absolute -bottom-14 -left-8 origin-bottom-left scale-75 sm:-bottom-12 sm:-left-20 sm:scale-100">
                <PixelSchnauzer size={190} label={t("dog.name")} />
              </div>
            </Reveal>
          </div>
        </section>

        <FlipWords locale={locale} />

        {/* ÜBER MONICA */}
        <section id="about" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[1fr_1fr] md:items-center">
            <Reveal>
              <SectionHead kicker={t("about.kicker")} title={t("about.title")} />
              <p className="mt-6 text-lg text-ink-soft">{t("about.p1")}</p>
              <p className="mt-4 text-lg text-ink-soft">{t("about.p2")}</p>
            </Reveal>
            <div className="grid gap-4 sm:grid-cols-2">
              {facts.map((f, i) => (
                <Reveal key={f.title} delay={i * 0.1} className={i === 0 ? "sm:col-span-2" : ""}>
                  <div className={`tile h-full p-6 ${i === 0 ? "sm:pr-36" : ""} ${["tile-salmon", "tile-teal", "tile-peri"][i]}`}>
                    <span className="pill-glass">{["MX → DE", "ES · DE", "A1 – B1"][i]}</span>
                    <h3 className="mt-4 font-display text-2xl font-semibold">{f.title}</h3>
                    <p className="mt-1 text-white/90">{f.text}</p>
                    {i === 0 && <div className="absolute bottom-3 right-6 hidden w-24 text-white/70 sm:block"><Rocket /></div>}
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* SO FUNKTIONIERT'S */}
        <section id="method" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 pb-24">
            <Reveal>
              <SectionHead kicker={t("method.kicker")} title={t("method.title")} />
            </Reveal>
            <div className="mt-12 grid gap-5 lg:grid-cols-[1.25fr_1fr]">
              <Reveal>
                <div className="tile tile-teal flex h-full flex-col p-7">
                  <span className="pill-glass self-start">{t("hero.cta")}</span>
                  <span className="float-word right-8 top-7 hidden bg-paper text-teal-deep sm:block" style={{ ["--r" as string]: "6deg" }} aria-hidden>Montag · lunes</span>
                  <span className="float-word left-8 bottom-10 hidden bg-sun text-ink sm:block" style={{ ["--r" as string]: "-7deg", animationDelay: "1.4s" }} aria-hidden>Pünktlich!</span>
                  <CalendarPlan className="mt-4 max-w-md self-center" />
                </div>
              </Reveal>
              <ol className="grid gap-4 sm:grid-cols-2">
                {steps.map((s, i) => (
                  <Reveal key={s.title} delay={i * 0.08}>
                    <li className="card h-full p-6">
                      <span className={`grid h-11 w-11 place-items-center rounded-full font-display text-lg font-bold text-white ${["bg-coral", "bg-mint", "bg-sky", "bg-ink"][i]}`}>{i + 1}</span>
                      <h3 className="mt-4 font-display text-xl font-semibold">{s.title}</h3>
                      <p className="mt-2 text-ink-soft">{s.text}</p>
                    </li>
                  </Reveal>
                ))}
              </ol>
            </div>
          </div>
        </section>

        {/* NIVEAUS */}
        <section id="levels" className="scroll-mt-20 bg-paper dotted-bg">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <SectionHead kicker={t("levels.kicker")} title={t("levels.title")} subtitle={t("levels.subtitle")} />
            </Reveal>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {levels.map((l, i) => (
                <Reveal key={l.code} delay={(i % 3) * 0.08}>
                  <article className={`h-full rounded-[1.6rem] p-6 lift ${LEVEL_COLORS[i]}`}>
                    <div className="flex items-center gap-4">
                      <span className="grid h-16 w-16 place-items-center rounded-2xl bg-paper font-display text-3xl font-bold">{l.code}</span>
                      <div>
                        <h3 className="font-display text-xl font-semibold">{l.name}</h3>
                        <div className="mt-1.5 flex gap-1" aria-hidden>
                          {Array.from({ length: 6 }, (_, k) => (
                            <span key={k} className={`h-2 w-5 rounded-full ${k <= i ? "bg-ink" : "bg-paper"}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="mt-4 text-ink-soft">{l.text}</p>
                    <span className={`mt-4 inline-block rounded-full px-3 py-1 text-xs font-bold ${i < 3 ? "bg-ink text-white" : "bg-paper"}`}>
                      {i < 3 ? t("levels.tagLive") : t("levels.tagSelf")}
                    </span>
                  </article>
                </Reveal>
              ))}
            </div>
            <Reveal>
              <div className="mt-8 flex flex-col items-start gap-5 rounded-[1.6rem] border-2 border-dashed border-ink/30 bg-cream p-6 sm:flex-row sm:items-center sm:justify-between" data-placement-teaser>
                <div className="flex items-center gap-4">
                  <span aria-hidden className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-sun font-display text-2xl font-bold">?</span>
                  <div>
                    <h3 className="font-display text-2xl font-semibold">{t("placement.teaserTitle")}</h3>
                    <p className="text-ink-soft">{t("placement.teaserText")}</p>
                  </div>
                </div>
                <Link href="/einstufung" className="btn btn-primary shrink-0">
                  {t("placement.teaserCta")} →
                </Link>
              </div>
            </Reveal>
          </div>
        </section>

        {/* PLATTFORM */}
        <section id="portal" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <div className="grid gap-5 lg:grid-cols-[1.1fr_1fr]">
              <Reveal>
                <div className="tile tile-peri flex h-full flex-col p-8">
                  <span className="pill-glass self-start">{t("portal.kicker")}</span>
                  <h2 className="mt-4 font-display text-4xl font-semibold leading-[1.05] sm:text-5xl">{t("portal.title")}</h2>
                  <p className="mt-4 max-w-lg text-lg text-white/90">{t("portal.subtitle")}</p>
                  <Link href="/lernen" className="btn btn-primary mt-7 self-start">
                    {t("portal.open")} →
                  </Link>
                  <span className="float-word left-10 bottom-28 hidden bg-paper text-peri-deep lg:block" style={{ ["--r" as string]: "-6deg" }} aria-hidden>Wunderbar!</span>
                  <span className="float-word left-24 bottom-12 hidden bg-sun text-ink lg:block" style={{ ["--r" as string]: "5deg", animationDelay: "1.2s" }} aria-hidden>+10 Punkte</span>
                  <LaptopLearner className="mt-6 max-w-sm self-end" />
                </div>
              </Reveal>
              <div className="grid gap-5">
                <Reveal delay={0.1}>
                  <ExerciseDemo demos={t.raw("portal.demos") as Demo[]} tryLabel={t("portal.demoTry")} />
                </Reveal>
                <div className="grid gap-4 sm:grid-cols-2">
                  {features.map((f, i) => (
                    <Reveal key={f.title} delay={i * 0.07}>
                      <div className={`h-full rounded-[1.4rem] p-5 ${FEATURE_COLORS[i]}`}>
                        <span className="grid h-10 w-10 place-items-center rounded-xl bg-paper font-display text-lg font-bold">{FEATURE_ICONS[i]}</span>
                        <h3 className="mt-3 font-display text-lg font-semibold">{f.title}</h3>
                        <p className="mt-1 text-sm text-ink-soft">{f.text}</p>
                      </div>
                    </Reveal>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* ZUSATZMODULE */}
        <section id="modules" className="scroll-mt-20 bg-paper dotted-bg">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <SectionHead kicker={t("modules.kicker")} title={t("modules.title")} subtitle={t("modules.subtitle")} />
            </Reveal>
            <ModuleCards items={modules} />
          </div>
        </section>

        {/* PREISE */}
        <section id="pricing" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <SectionHead kicker={t("pricing.kicker")} title={t("pricing.title")} subtitle={t("pricing.subtitle")} center />
            </Reveal>
            <div className="mt-14 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
              <PriceCard product="trial" p={P("trial")} tags={tags} title={t("pricing.trial")} note={t("pricing.trialNote")} color="bg-paper" cta={t("pricing.choose")} href={bookHref(locale, "trial")} />
              <PriceCard product="lesson" p={P("lesson")} tags={tags} title={t("pricing.single")} note={t("pricing.singleNote")} color="bg-paper" cta={t("pricing.choose")} href={bookHref(locale, "lesson")} />
              <PriceCard
                product="pack5"
                p={P("pack5")}
                tags={tags}
                size={5}
                title={t("pricing.pack5")}
                color="tile tile-salmon"
                badge={t("pricing.popular")}
                cta={t("pricing.choose")}
                href={bookHref(locale, "pack5")}
                highlight
              />
              <PriceCard product="pack10" p={P("pack10")} tags={tags} size={10} title={t("pricing.pack10")} color="bg-paper" cta={t("pricing.choose")} href={bookHref(locale, "pack10")} />
            </div>
            <div className="mt-5 grid gap-5 lg:grid-cols-[1.4fr_1fr]">
              <Reveal delay={0.05}>
                <div className="tile tile-teal flex h-full flex-col items-start gap-5 p-7 sm:flex-row sm:items-center">
                  <Image src="/dominic.webp" alt="Dominic" width={320} height={320} className="size-24 shrink-0 rounded-full bg-sun object-cover" />
                  <div className="flex-1">
                    <p className="text-xs font-bold uppercase tracking-widest text-white/80">{t("pricing.nativeKicker")}</p>
                    <h3 className="mt-1 font-display text-2xl font-semibold">{t("pricing.nativeTitle")}</h3>
                    <p className="mt-2 text-white/90">{t("pricing.nativeText")}</p>
                    <p className="mt-2 text-sm font-bold">{t("pricing.nativeNote")}</p>
                    <div className="mt-4 flex flex-wrap items-center gap-4">
                      <div data-price-card="native" data-base={P("native").base} data-tpl-was={tags.was} data-tpl-off={tags.off}>
                        <p className="font-display text-4xl font-bold">
                          <span data-pc-final>{fmtPrice(P("native").final)}</span>
                          <span className="text-base font-bold text-white/80"> USD{t("pricing.perHour")}</span>
                        </p>
                        <Discounted p={P("native")} tags={tags} light />
                      </div>
                      <a href={bookHref(locale, "native")} className="btn btn-primary">
                        {t("pricing.nativeCta")}
                      </a>
                    </div>
                  </div>
                </div>
              </Reveal>
              <Reveal delay={0.1}>
                <div className="tile tile-ink flex h-full flex-col justify-between gap-4 p-7">
                  <div className="flex items-start justify-between gap-4">
                    <div>
                      <h3 className="font-display text-2xl font-semibold">{t("pricing.portal")}</h3>
                      <p className="mt-1 text-white/70">
                        <span data-price-card="portalYear" data-tpl-final={t.raw("pricing.yearly") as string}>
                          <span data-pc-final>{t("pricing.yearly", { price: fmtPrice(P("portalYear").final) })}</span>
                        </span>{" "}
                        · {t("pricing.included")}
                      </p>
                    </div>
                    <PixelSchnauzer size={104} pose="sit" prop="cap" />
                  </div>
                  <div data-price-card="portal" data-tpl-was={tags.was} data-tpl-off={tags.off}>
                    <p className="font-display text-5xl font-bold text-sun">
                      <span data-pc-final>{fmtPrice(P("portal").final)}</span>
                      <span className="text-lg font-bold text-white/70"> USD{t("pricing.perMonth")}</span>
                    </p>
                    <Discounted p={P("portal")} tags={tags} light />
                    <a href={`/${locale}/abo`} className="btn btn-on-ink mt-4">{t("area.subscribeCta")}</a>
                  </div>
                </div>
              </Reveal>
            </div>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 bg-paper dotted-bg">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <SectionHead kicker={t("faq.kicker")} title={t("faq.title")} />
            </Reveal>
            <div className="grid gap-3">
              {faqs.map((f, i) => (
                <Reveal key={f.q} delay={i * 0.05}>
                  <details className="group rounded-[1.4rem] bg-cream p-5 open:bg-sky-soft">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-semibold">
                      {f.q}
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full bg-ink text-white transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-ink-soft">{f.a}</p>
                  </details>
                </Reveal>
              ))}
              <AskMonica variant="faq" className="mt-3" />
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-24">
          <Reveal>
            <div className="tile tile-salmon mx-auto grid max-w-6xl items-center gap-6 p-8 sm:p-12 md:grid-cols-[1.1fr_1fr]">
              <div>
                <span className="pill-glass">¡Vamos! · Los geht&apos;s!</span>
                <h2 className="mt-4 font-display text-4xl font-semibold sm:text-6xl">{t("cta.title")}</h2>
                <p className="mt-4 max-w-xl text-lg text-white/90">{t("cta.text")}</p>
                <a href={bookHref(locale)} className="btn btn-primary mt-8 text-lg">
                  {t("cta.button")} →
                </a>
              </div>
              <VideoCall className="max-w-md justify-self-end" />
              <span className="float-word bottom-8 left-[46%] hidden bg-paper text-salmon-deep md:block" style={{ ["--r" as string]: "-6deg" }} aria-hidden>Gemütlichkeit</span>
            </div>
          </Reveal>
        </section>
        {/* BEWERTUNGEN (echte Bewertungen von Schülern) */}
        <Testimonials />
      </main>
      <Footer />
    </>
  );
}

function PriceCard({
  product,
  p,
  tags,
  size,
  title,
  note,
  color,
  cta,
  badge,
  href,
  highlight = false,
}: {
  product: Product;
  p: Priced;
  tags: Tags;
  size?: number;
  href: string;
  title: string;
  note?: string;
  color: string;
  cta: string;
  badge?: string;
  highlight?: boolean;
}) {
  return (
    <Reveal>
      <div
        className={`relative flex h-full flex-col rounded-[1.6rem] p-6 ${color} ${highlight ? "lg:-translate-y-3" : "shadow-[var(--shadow-pop)]"}`}
        data-price-card={product}
        data-base={p.base}
        data-size={size}
        data-tpl-was={tags.was}
        data-tpl-off={tags.off}
        data-tpl-per={size ? tags.per : undefined}
      >
        {badge && (
          <span className="mb-3 self-start rounded-full bg-sun px-3 py-1 text-xs font-bold text-ink">{badge}</span>
        )}
        <h3 className="font-display text-lg font-bold">{title}</h3>
        <p className="mt-4 font-display text-5xl font-bold">
          <span data-pc-final>{fmtPrice(p.final)}</span>
          <span className={`text-base font-bold ${highlight ? "text-white/80" : "text-ink-soft"}`}> USD</span>
        </p>
        <Discounted p={p} tags={tags} light={highlight} />
        <p className={`mt-2 flex-1 text-sm ${highlight ? "text-white/90" : "text-ink-soft"}`} data-pc-note>
          {size ? fill(tags.per, { price: fmtPrice(Math.round((p.final / size) * 100) / 100) }) : note}
        </p>
        <a href={href} className={`btn mt-6 w-full ${highlight ? "btn-primary" : "btn-light"}`}>
          {cta}
        </a>
      </div>
    </Reveal>
  );
}

// Schwebende Wörter nur im freien Rand neben dem Inhalt (max-w-6xl = 72rem), nie hinter Text
const L = "right-[calc(50%+36rem+1rem)]";
const R = "left-[calc(50%+36rem+2.5rem)]";
const CHIPS = [
  { w: "der", c: "bg-sky text-white", pos: `${L} top-[14%]`, r: "-8deg", d: "0s" },
  { w: "¡Hola!", c: "bg-sun", pos: `${L} top-[48%]`, r: "5deg", d: "0.6s" },
  { w: "die", c: "bg-coral text-white", pos: `${L} bottom-[12%]`, r: "6deg", d: "1.2s" },
  { w: "das", c: "bg-mint text-white", pos: `${R} top-[12%]`, r: "-4deg", d: "2s" },
  { w: "Wunderbar", c: "bg-lilac", pos: `${R} bottom-[14%]`, r: "-6deg", d: "1.8s" },
];

function FloatingChips() {
  return (
    <div className="pointer-events-none absolute inset-0 hidden min-[1500px]:block" aria-hidden>
      {CHIPS.map((c) => (
        <span
          key={c.w}
          className={`absolute animate-float rounded-full px-3.5 py-1.5 text-sm font-bold opacity-90 ${c.c} ${c.pos}`}
          style={{ ["--r" as string]: c.r, animationDelay: c.d }}
        >
          {c.w}
        </span>
      ))}
    </div>
  );
}

/** Kleine Pixel-Symbole für die Zusatzmodule: Kreuz, Zahnrad, Waage, Zertifikat */
