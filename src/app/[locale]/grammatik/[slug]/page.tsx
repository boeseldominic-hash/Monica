import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { LearnNav } from "@/components/LearnNav";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { Marked, LEGEND, legendClass } from "@/components/Marked";
import { Link } from "@/i18n/navigation";
import { bookingUrl } from "@/config/site";
import { routing } from "@/i18n/routing";
import { getTopic, grammarTopics, type L } from "@/content/grammar";

export function generateStaticParams() {
  return routing.locales.flatMap((locale) => grammarTopics.map((g) => ({ locale, slug: g.slug })));
}

export async function generateMetadata({ params }: { params: Promise<{ locale: string; slug: string }> }): Promise<Metadata> {
  const { locale, slug } = await params;
  const topic = getTopic(slug);
  if (!topic) return {};
  const l = locale as keyof L;
  return { title: `${topic.title[l]} · Deutsch con Monica`, description: topic.summary[l] };
}

export default async function GrammarTopicPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const topic = getTopic(slug);
  if (!topic) notFound();
  const t = await getTranslations("grammar");
  const l = locale as keyof L;
  const used = new Set(
    [...topic.examples.map((e) => e.de), ...(topic.table?.rows.flat() ?? [])].join(" ").match(/\[([mfnpv]):/g)?.map((x) => x[1]) ?? [],
  );

  return (
    <>
      <Header bookingUrl={bookingUrl} />
      <LearnNav />
      <main className="dotted-bg">
        <article className="mx-auto max-w-4xl px-5 py-14">
          <Link href="/grammatik" className="font-semibold text-ink-soft hover:text-coral">← {t("back")}</Link>
          <div className="mt-6 flex items-center gap-3">
            <span className="rounded-full border-2 border-ink bg-sun px-3 py-0.5 font-display text-sm font-bold">{topic.level}</span>
            <span className="text-sm text-ink-soft">{t("draft")}</span>
          </div>
          <h1 className="mt-4 font-display text-5xl font-semibold sm:text-6xl">{topic.title[l]}</h1>
          <p className="mt-3 text-xl text-ink-soft">{topic.summary[l]}</p>

          <section className="card mt-10 p-6 sm:p-8">
            <h2 className="font-display text-2xl font-bold">{t("rule")}</h2>
            <p className="mt-3 text-lg leading-relaxed">{topic.rule[l]}</p>
            {topic.table && (
              <div className="mt-6 overflow-x-auto">
                <table className="w-full min-w-[480px] border-separate border-spacing-0 overflow-hidden rounded-2xl border-2 border-ink text-left">
                  <thead className="bg-ink text-cream">
                    <tr>{topic.table.head.map((h, i) => <th key={i} className="px-4 py-2.5 font-display font-semibold">{h}</th>)}</tr>
                  </thead>
                  <tbody>
                    {topic.table.rows.map((r, i) => (
                      <tr key={i} className={i % 2 ? "bg-cream" : "bg-paper"}>
                        {r.map((c, j) => (
                          <td key={j} className={`border-t-2 border-ink/10 px-4 py-2.5 ${j === 0 ? "font-semibold text-ink-soft" : "text-lg"}`}>
                            <Marked text={c} />
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </section>

          <section className="mt-10">
            <h2 className="font-display text-2xl font-bold">{t("examples")}</h2>
            <ul className="mt-3 flex flex-wrap gap-3 text-sm">
              {LEGEND.filter((k) => used.has(k)).map((k) => (
                <li key={k} className={`rounded-md border-b-2 px-2 py-0.5 font-semibold ${legendClass(k)}`}>{t(`legend.${k}`)}</li>
              ))}
            </ul>
            <ol className="mt-5 grid gap-4">
              {topic.examples.map((e, i) => (
                <li key={i} className="card flex flex-col gap-2 p-5 sm:flex-row sm:items-center sm:justify-between">
                  <p className="font-display text-2xl" lang="de"><Marked text={e.de} /></p>
                  <p className="text-ink-soft sm:max-w-[45%] sm:text-right">{e.note[l]}</p>
                </li>
              ))}
            </ol>
          </section>

          <section className="mt-10 flex flex-col items-center gap-6 rounded-3xl border-2 border-ink bg-mint-soft p-6 sm:flex-row sm:p-8">
            <PixelSchnauzer size={110} />
            <div className="flex-1">
              <h2 className="font-display text-xl font-bold">{t("tip")}</h2>
              <p className="mt-2 text-lg">{topic.tip[l]}</p>
            </div>
          </section>

          <div className="mt-10 flex flex-wrap items-center gap-4">
            <span className="btn btn-light cursor-not-allowed opacity-60" aria-disabled>{t("practice")}</span>
            <span className="font-pixel text-sm text-ink-soft">{t("practiceSoon")}</span>
          </div>
        </article>
      </main>
      <Footer />
    </>
  );
}
