import Image from "next/image";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { Reveal } from "@/components/Reveal";
import { ExerciseDemo } from "@/components/ExerciseDemo";
import { MonicaPhoto } from "@/components/MonicaPhoto";
import { WordMarquee } from "@/components/WordMarquee";
import { pricing } from "@/config/pricing";
import { bookingUrl, nativeBookingUrl } from "@/config/site";

type Item = { title: string; text: string };
type Level = { code: string; name: string; text: string };
type Faq = { q: string; a: string };

const LEVEL_COLORS = ["bg-mint-soft", "bg-mint", "bg-sky-soft", "bg-sky", "bg-sun-soft", "bg-sun"];
const FEATURE_ICONS = ["∞", "★", "▤", "Aa"];
const MODULE_COLORS = ["bg-coral-soft", "bg-sky-soft", "bg-sun-soft", "bg-mint-soft"];
const FEATURE_COLORS = ["bg-coral-soft", "bg-sun-soft", "bg-mint-soft", "bg-sky-soft"];

function SectionHead({ kicker, title, subtitle, center = false }: { kicker: string; title: string; subtitle?: string; center?: boolean }) {
  return (
    <div className={center ? "mx-auto max-w-2xl text-center" : "max-w-2xl"}>
      <span className="inline-block rounded-full border-2 border-ink bg-paper px-3 py-0.5 font-pixel text-sm">{kicker}</span>
      <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] sm:text-5xl">{title}</h2>
      {subtitle && <p className="mt-4 text-lg text-ink-soft">{subtitle}</p>}
    </div>
  );
}

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();

  const badges = t.raw("hero.badges") as string[];
  const facts = t.raw("about.facts") as Item[];
  const steps = t.raw("method.steps") as Item[];
  const levels = t.raw("levels.items") as Level[];
  const features = t.raw("portal.features") as Item[];
  const faqs = t.raw("faq.items") as Faq[];
  const bubbles = t.raw("dog.bubbles") as string[];
  const modules = t.raw("modules.items") as Item[];

  return (
    <>
      <Header bookingUrl={bookingUrl} />
      <main>
        {/* HERO */}
        <section className="dotted-bg relative overflow-hidden">
          <FloatingChips />
          <div className="relative mx-auto grid max-w-6xl items-center gap-12 px-5 pb-20 pt-14 md:grid-cols-[1.15fr_1fr] md:pt-20">
            <Reveal>
              <span className="inline-flex items-center gap-2 rounded-full border-2 border-ink bg-sun px-3 py-1 text-sm font-bold shadow-[2px_2px_0_0_var(--color-ink)]">
                <span className="h-2 w-2 animate-pulse rounded-full bg-coral" /> {t("hero.eyebrow")}
              </span>
              <h1 className="mt-6 font-display text-5xl font-semibold leading-[1.02] sm:text-6xl lg:text-7xl">
                {t("hero.titleA")}{" "}
                <span className="relative inline-block">
                  {t("hero.titleB")}
                  <svg className="absolute -bottom-2 left-0 w-full" viewBox="0 0 300 12" preserveAspectRatio="none" aria-hidden>
                    <path d="M2 9 C 60 2, 120 2, 180 7 S 270 10, 298 4" stroke="var(--color-sun)" strokeWidth="5" fill="none" strokeLinecap="round" />
                  </svg>
                </span>
              </h1>
              <p className="mt-7 max-w-xl text-lg text-ink-soft sm:text-xl">{t("hero.subtitle")}</p>
              <div className="mt-8 flex flex-wrap gap-4">
                <a href={bookingUrl} className="btn btn-primary text-lg">
                  {t("hero.cta")} →
                </a>
                <a href="#method" className="btn btn-light text-lg">
                  {t("hero.secondary")}
                </a>
              </div>
              <ul className="mt-9 flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
                {badges.map((b) => (
                  <li key={b} className="flex items-center gap-2">
                    <span className="grid h-5 w-5 place-items-center rounded-full border-2 border-ink bg-mint text-[10px]">✓</span>
                    {b}
                  </li>
                ))}
              </ul>
            </Reveal>
            <Reveal delay={0.15} className="relative mx-auto w-full max-w-md">
              <MonicaPhoto label={t("hero.photo")} src="/monica.webp" />
              <div className="absolute -bottom-10 -left-8 sm:-left-16">
                <PixelSchnauzer size={200} bubbles={bubbles} label={t("dog.name")} />
              </div>
            </Reveal>
          </div>
        </section>

        <WordMarquee />

        {/* ÜBER MONICA */}
        <section id="about" className="scroll-mt-20">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[1fr_1fr] md:items-center">
            <Reveal>
              <SectionHead kicker={t("about.kicker")} title={t("about.title")} />
              <p className="mt-6 text-lg text-ink-soft">{t("about.p1")}</p>
              <p className="mt-4 text-lg text-ink-soft">{t("about.p2")}</p>
            </Reveal>
            <div className="grid gap-5">
              {facts.map((f, i) => (
                <Reveal key={f.title} delay={i * 0.1}>
                  <div
                    className={`card flex items-center gap-5 p-5 ${i === 1 ? "md:ml-10" : ""} ${i === 2 ? "md:ml-4" : ""}`}
                    style={{ rotate: `${[-1.5, 1, -0.5][i]}deg` }}
                  >
                    <span className={`grid h-14 w-14 shrink-0 place-items-center rounded-2xl border-2 border-ink font-display text-2xl font-bold ${["bg-coral text-white", "bg-sun", "bg-mint"][i]}`}>
                      {["MX", "3", "A1"][i]}
                    </span>
                    <div>
                      <h3 className="font-display text-xl font-bold">{f.title}</h3>
                      <p className="text-ink-soft">{f.text}</p>
                    </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* SO FUNKTIONIERT'S */}
        <section id="method" className="scroll-mt-20 border-y-2 border-ink bg-sun-soft">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <SectionHead kicker={t("method.kicker")} title={t("method.title")} center />
            </Reveal>
            <ol className="mt-14 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
              {steps.map((s, i) => (
                <Reveal key={s.title} delay={i * 0.08}>
                  <li className="card relative h-full p-6 pt-10">
                    <span className="absolute -top-6 left-6 grid h-12 w-12 place-items-center rounded-full border-2 border-ink bg-coral font-display text-xl font-bold text-white shadow-[3px_3px_0_0_var(--color-ink)]">
                      {i + 1}
                    </span>
                    <h3 className="font-display text-xl font-bold">{s.title}</h3>
                    <p className="mt-2 text-ink-soft">{s.text}</p>
                  </li>
                </Reveal>
              ))}
            </ol>
          </div>
        </section>

        {/* NIVEAUS */}
        <section id="levels" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <SectionHead kicker={t("levels.kicker")} title={t("levels.title")} subtitle={t("levels.subtitle")} />
            </Reveal>
            <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {levels.map((l, i) => (
                <Reveal key={l.code} delay={(i % 3) * 0.08}>
                  <article className="card group h-full p-6 transition-transform hover:-translate-y-1 hover:rotate-[-0.6deg]">
                    <div className="flex items-center gap-4">
                      <span className={`grid h-16 w-16 place-items-center rounded-2xl border-2 border-ink font-display text-3xl font-bold ${LEVEL_COLORS[i]}`}>
                        {l.code}
                      </span>
                      <div>
                        <h3 className="font-display text-xl font-bold">{l.name}</h3>
                        <div className="mt-1.5 flex gap-1" aria-hidden>
                          {Array.from({ length: 6 }, (_, k) => (
                            <span key={k} className={`h-2 w-5 rounded-full border border-ink ${k <= i ? "bg-coral" : "bg-paper"}`} />
                          ))}
                        </div>
                      </div>
                    </div>
                    <p className="mt-4 text-ink-soft">{l.text}</p>
                    <span
                      className={`mt-4 inline-block rounded-full border-2 border-ink px-3 py-0.5 text-xs font-bold ${
                        i < 3 ? "bg-coral text-white" : "border-dashed bg-paper"
                      }`}
                    >
                      {i < 3 ? t("levels.tagLive") : t("levels.tagSelf")}
                    </span>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* PLATTFORM */}
        <section id="portal" className="scroll-mt-20 border-y-2 border-ink bg-sky-soft dotted-bg">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 lg:grid-cols-[1fr_1.05fr] lg:items-center">
            <div>
              <Reveal>
                <SectionHead kicker={t("portal.kicker")} title={t("portal.title")} subtitle={t("portal.subtitle")} />
              </Reveal>
              <div className="mt-10 grid gap-4 sm:grid-cols-2">
                {features.map((f, i) => (
                  <Reveal key={f.title} delay={i * 0.07}>
                    <div className="card h-full p-5">
                      <span className={`grid h-11 w-11 place-items-center rounded-xl border-2 border-ink font-display text-lg font-bold ${FEATURE_COLORS[i]}`}>
                        {FEATURE_ICONS[i]}
                      </span>
                      <h3 className="mt-3 font-display text-lg font-bold">{f.title}</h3>
                      <p className="mt-1 text-sm text-ink-soft">{f.text}</p>
                    </div>
                  </Reveal>
                ))}
              </div>
              <p className="mt-6 inline-block rounded-full border-2 border-dashed border-ink px-3 py-1 font-pixel text-sm">
                {t("portal.soon")}
              </p>
            </div>
            <Reveal delay={0.1}>
              <ExerciseDemo
                question={t("portal.demoQuestion")}
                options={t.raw("portal.demoOptions") as string[]}
                correctIndex={1}
                correctText={t("portal.demoCorrect")}
                wrongText={t("portal.demoWrong")}
                tryLabel={t("portal.demoTry")}
              />
            </Reveal>
          </div>
        </section>

        {/* ZUSATZMODULE */}
        <section id="modules" className="scroll-mt-20 border-b-2 border-ink bg-ink text-cream">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <div className="max-w-2xl">
                <span className="inline-block rounded-full border-2 border-cream bg-ink px-3 py-0.5 font-pixel text-sm">{t("modules.kicker")}</span>
                <h2 className="mt-4 font-display text-4xl font-bold leading-[1.05] sm:text-5xl">{t("modules.title")}</h2>
                <p className="mt-4 text-lg text-cream/75">{t("modules.subtitle")}</p>
              </div>
            </Reveal>
            <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {modules.map((m, i) => (
                <Reveal key={m.title} delay={i * 0.07}>
                  <article className={`card flex h-full flex-col p-6 text-ink ${MODULE_COLORS[i]}`}>
                    <span className="grid h-14 w-14 place-items-center rounded-2xl border-2 border-ink bg-paper" aria-hidden>
                      <ModuleIcon kind={i} />
                    </span>
                    <h3 className="mt-4 font-display text-xl font-bold">{m.title}</h3>
                    <p className="mt-2 flex-1 text-ink-soft">{m.text}</p>
                    <p className="mt-5 font-display text-lg font-bold">{t("modules.price", { price: i === 3 ? pricing.goetheMonthly : pricing.moduleMonthly })}</p>
                    <p className="text-sm text-ink-soft">
                      {t("modules.total", { total: pricing.portalMonthly + (i === 3 ? pricing.goetheMonthly : pricing.moduleMonthly) })}
                    </p>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* PREISE */}
        <section id="pricing" className="scroll-mt-20">
          <div className="mx-auto max-w-6xl px-5 py-24">
            <Reveal>
              <SectionHead kicker={t("pricing.kicker")} title={t("pricing.title")} subtitle={t("pricing.subtitle")} center />
            </Reveal>
            <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
              <PriceCard title={t("pricing.trial")} price={pricing.trial} note={t("pricing.trialNote")} color="bg-mint-soft" cta={t("pricing.choose")} />
              <PriceCard title={t("pricing.single")} price={pricing.single} note={t("pricing.singleNote")} color="bg-paper" cta={t("pricing.choose")} />
              <PriceCard
                title={t("pricing.pack5")}
                price={pricing.pack5}
                note={t("pricing.perLesson", { price: pricing.pack5 / 5 })}
                color="bg-sun-soft"
                badge={t("pricing.popular")}
                cta={t("pricing.choose")}
                highlight
              />
              <PriceCard title={t("pricing.pack10")} price={pricing.pack10} note={t("pricing.perLesson", { price: pricing.pack10 / 10 })} color="bg-paper" cta={t("pricing.choose")} />
            </div>
            <Reveal delay={0.05}>
              <div className="card mt-8 flex flex-col items-start gap-6 bg-sky-soft p-7 md:flex-row md:items-center">
                <Image
                  src="/dominic.webp"
                  alt="Dominic"
                  width={320}
                  height={320}
                  className="size-28 shrink-0 -rotate-3 rounded-full border-2 border-ink bg-sun object-cover"
                  style={{ boxShadow: "var(--shadow-pop)" }}
                />
                <div className="flex-1">
                  <p className="text-xs font-bold uppercase tracking-widest text-ink-soft">{t("pricing.nativeKicker")}</p>
                  <h3 className="mt-1 font-display text-2xl font-bold">{t("pricing.nativeTitle")}</h3>
                  <p className="mt-2 max-w-2xl text-ink-soft">{t("pricing.nativeText")}</p>
                  <p className="mt-2 text-sm font-bold">{t("pricing.nativeNote")}</p>
                </div>
                <div className="flex flex-col items-start gap-3 md:items-end">
                  <p className="font-display text-5xl font-bold">
                    {pricing.native}
                    <span className="text-lg font-bold text-ink-soft"> USD{t("pricing.perHour")}</span>
                  </p>
                  <a href={nativeBookingUrl} className="btn btn-light">
                    {t("pricing.nativeCta")}
                  </a>
                </div>
              </div>
            </Reveal>
            <Reveal delay={0.1}>
              <div className="card mt-8 flex flex-col items-start gap-6 bg-ink p-7 text-cream sm:flex-row sm:items-center">
                <PixelSchnauzer size={90} />
                <div className="flex-1">
                  <h3 className="font-display text-2xl font-bold">{t("pricing.portal")}</h3>
                  <p className="text-cream/70">
                    {t("pricing.yearly", { price: pricing.portalYearly })} · {t("pricing.included")}
                  </p>
                </div>
                <p className="font-display text-5xl font-bold text-sun">
                  {pricing.portalMonthly}
                  <span className="text-lg font-bold text-cream/70"> USD{t("pricing.perMonth")}</span>
                </p>
              </div>
            </Reveal>
          </div>
        </section>

        {/* FAQ */}
        <section id="faq" className="scroll-mt-20 border-t-2 border-ink bg-coral-soft">
          <div className="mx-auto grid max-w-6xl gap-12 px-5 py-24 md:grid-cols-[0.8fr_1.2fr]">
            <Reveal>
              <SectionHead kicker={t("faq.kicker")} title={t("faq.title")} />
            </Reveal>
            <div className="grid gap-4">
              {faqs.map((f, i) => (
                <Reveal key={f.q} delay={i * 0.05}>
                  <details className="card group p-5 open:bg-paper">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-4 font-display text-lg font-bold">
                      {f.q}
                      <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border-2 border-ink bg-sun transition-transform group-open:rotate-45">+</span>
                    </summary>
                    <p className="mt-3 text-ink-soft">{f.a}</p>
                  </details>
                </Reveal>
              ))}
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="px-5 py-24">
          <Reveal>
            <div className="card relative mx-auto max-w-4xl overflow-hidden bg-mint p-10 text-center sm:p-14" style={{ boxShadow: "var(--shadow-pop-lg)" }}>
              <h2 className="font-display text-5xl font-bold sm:text-6xl">{t("cta.title")}</h2>
              <p className="mx-auto mt-4 max-w-xl text-lg">{t("cta.text")}</p>
              <a href={bookingUrl} className="btn btn-primary mt-8 text-lg">
                {t("cta.button")} →
              </a>
              <span className="absolute -left-4 top-6 rotate-[-12deg] rounded-lg border-2 border-ink bg-sun px-2 py-1 font-pixel text-sm">¡Vamos!</span>
              <span className="absolute -right-3 bottom-8 rotate-[10deg] rounded-lg border-2 border-ink bg-paper px-2 py-1 font-pixel text-sm">Los geht&apos;s!</span>
            </div>
          </Reveal>
        </section>
      </main>
      <Footer />
    </>
  );
}

function PriceCard({
  title,
  price,
  note,
  color,
  cta,
  badge,
  highlight = false,
}: {
  title: string;
  price: number;
  note: string;
  color: string;
  cta: string;
  badge?: string;
  highlight?: boolean;
}) {
  return (
    <Reveal>
      <div className={`card relative flex h-full flex-col p-6 ${color} ${highlight ? "lg:-translate-y-3" : ""}`} style={highlight ? { boxShadow: "var(--shadow-pop-lg)" } : undefined}>
        {badge && (
          <span className="absolute -top-4 right-5 rotate-3 rounded-full border-2 border-ink bg-coral px-3 py-0.5 text-xs font-bold text-white">{badge}</span>
        )}
        <h3 className="font-display text-lg font-bold">{title}</h3>
        <p className="mt-4 font-display text-5xl font-bold">
          {price}
          <span className="text-base font-bold text-ink-soft"> USD</span>
        </p>
        <p className="mt-2 flex-1 text-sm text-ink-soft">{note}</p>
        <a href={bookingUrl} className={`btn mt-6 w-full ${highlight ? "btn-primary" : "btn-light"}`}>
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
  { w: "der", c: "bg-sky", pos: `${L} top-[14%]`, r: "-8deg", d: "0s" },
  { w: "¡Hola!", c: "bg-sun", pos: `${L} top-[48%]`, r: "5deg", d: "0.6s" },
  { w: "die", c: "bg-coral text-white", pos: `${L} bottom-[12%]`, r: "6deg", d: "1.2s" },
  { w: "das", c: "bg-mint", pos: `${R} top-[12%]`, r: "-4deg", d: "2s" },
  { w: "Wunderbar", c: "bg-lilac", pos: `${R} bottom-[14%]`, r: "-6deg", d: "1.8s" },
];

function FloatingChips() {
  return (
    <div className="pointer-events-none absolute inset-0 hidden min-[1400px]:block" aria-hidden>
      {CHIPS.map((c) => (
        <span
          key={c.w}
          className={`absolute animate-float rounded-xl border-2 border-ink px-3 py-1 font-pixel text-sm opacity-90 shadow-[2px_2px_0_0_var(--color-ink)] ${c.c} ${c.pos}`}
          style={{ ["--r" as string]: c.r, animationDelay: c.d }}
        >
          {c.w}
        </span>
      ))}
    </div>
  );
}

/** Kleine Pixel-Symbole für die Zusatzmodule: Kreuz, Zahnrad, Waage, Zertifikat */
function ModuleIcon({ kind }: { kind: number }) {
  const maps = [
    ["..XX..", "..XX..", "XXXXXX", "XXXXXX", "..XX..", "..XX.."],
    [".X..X.", "XXXXXX", ".X..X.", ".X..X.", "XXXXXX", ".X..X."],
    ["..XX..", "XXXXXX", "X.XX.X", "X.XX.X", "..XX..", ".XXXX."],
    ["XXXXXX", "X....X", "X.XX.X", "X....X", "XXXXXX", "..XX.."],
  ];
  const colors = ["#ff5d3a", "#6c8cff", "#1e1b3a", "#2fc3a0"];
  return (
    <svg viewBox="0 0 6 6" width="28" height="28" shapeRendering="crispEdges">
      {maps[kind].flatMap((row, y) =>
        [...row].map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colors[kind]} /> : null)),
      )}
    </svg>
  );
}
