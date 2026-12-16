import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { LearnNav } from "@/components/LearnNav";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { Reveal } from "@/components/Reveal";
import { Link } from "@/i18n/navigation";
import { bookingUrl } from "@/config/site";
import { grammarTopics, type L } from "@/content/grammar";

const LEVEL_BG: Record<string, string> = { A1: "bg-mint-soft", A2: "bg-mint", B1: "bg-sky-soft", B2: "bg-sky", C1: "bg-sun-soft", C2: "bg-sun" };

export default async function GrammarIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("grammar");
  const l = locale as keyof L;
  const levels = [...new Set(grammarTopics.map((g) => g.level))];

  return (
    <>
      <Header bookingUrl={bookingUrl} />
      <LearnNav />
      <main className="dotted-bg">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl font-semibold break-words sm:text-6xl">{t("title")}</h1>
              <p className="mt-4 text-lg text-ink-soft">{t("subtitle")}</p>
            </div>
            <PixelSchnauzer size={150} bubbles={["der · die · das"]} />
          </div>
          {levels.map((lv) => (
            <section key={lv} className="mt-14">
              <h2 className="flex items-center gap-3 font-display text-2xl font-semibold">
                <span className={`grid h-11 w-11 place-items-center rounded-xl border-2 border-ink font-display text-lg font-bold ${LEVEL_BG[lv]}`}>{lv}</span>
              </h2>
              <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                {grammarTopics
                  .filter((g) => g.level === lv)
                  .map((g, i) => (
                    <Reveal key={g.slug} delay={i * 0.06}>
                      <Link href={`/grammatik/${g.slug}`} className="card group block h-full p-6 transition-transform hover:-translate-y-1 hover:rotate-[-0.5deg]">
                        <h3 className="font-display text-xl font-bold group-hover:text-coral">{g.title[l]}</h3>
                        <p className="mt-2 text-ink-soft">{g.summary[l]}</p>
                        <span className="mt-4 inline-block font-pixel text-sm">→</span>
                      </Link>
                    </Reveal>
                  ))}
              </div>
            </section>
          ))}
        </div>
      </main>
      <Footer />
    </>
  );
}
