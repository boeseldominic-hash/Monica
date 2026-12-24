import { notFound } from "next/navigation";
import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { LearnNav } from "@/components/LearnNav";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { Marked, LEGEND, legendClass } from "@/components/Marked";
import { WhatText } from "@/components/grammar/WhatText";
import { Link } from "@/i18n/navigation";
import { GrammarQuiz } from "@/components/grammar/GrammarQuiz";
import { EXTRA_QUIZ } from "@/content/grammar-quiz";
import { getTopic, type L } from "@/content/grammar";
import { GrammarLock } from "@/components/grammar/GrammarLock";
import { checkAccess } from "@/lib/auth";

// Zugang hängt vom Konto ab (Abo oder bezahlte Stunde), deshalb pro Anfrage
export const dynamic = "force-dynamic";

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
  const { access } = await checkAccess("grammar");
  const open = access === "ok" || access === "preview";
  const used = new Set(
    [...topic.examples.map((e) => e.de), ...(topic.table?.rows.flat() ?? [])].join(" ").match(/\[([mfnpv]):/g)?.map((x) => x[1]) ?? [],
  );

  return (
    <>
      <Header />
      <LearnNav />
      <main className="dotted-bg">
        <article className="mx-auto max-w-4xl px-5 py-14">
          <Link href="/grammatik" className="inline-flex min-h-10 items-center font-semibold text-ink-soft hover:text-coral">← {t("back")}</Link>
          <div className="mt-6 flex items-center gap-3">
            <span className="rounded-full border border-ink/10 bg-sun px-3 py-0.5 font-display text-sm font-bold">{topic.level}</span>
            <span className="text-sm text-ink-soft">{t("draft")}</span>
          </div>
          <h1 className="mt-4 font-display text-4xl font-semibold break-words sm:text-6xl">{topic.title[l]}</h1>
          <p className="mt-3 text-xl text-ink-soft">{topic.summary[l]}</p>

          {!open ? (
            <GrammarLock access={access} />
          ) : (
            <>

              {topic.what && (
                <section className="mt-10 flex flex-col items-start gap-4 sm:flex-row sm:items-end">
                  <PixelSchnauzer size={130} pose="sit" prop="glasses" className="shrink-0" />
                  <div className="card relative flex-1 p-6 sm:mb-6">
                    <span aria-hidden className="absolute -top-3 left-10 h-5 w-5 rotate-45 border-t-2 border-l border-ink/10 bg-paper sm:top-auto sm:-bottom-3 sm:-left-3 sm:rotate-[-45deg]" />
                    <p className="font-pixel text-sm text-ink-soft">{t("millyHello")}</p>
                    <h2 className="mt-2 font-display text-2xl font-bold">{t("what")}</h2>
                    <WhatText text={topic.what[l]} />
                  </div>
                </section>
              )}

              {topic.steps && topic.steps.length > 0 && (
                <section className="mt-10">
                  <h2 className="font-display text-2xl font-bold">{t("steps")}</h2>
                  <ol className="mt-4 grid gap-4 md:grid-cols-3">
                    {topic.steps.map((s, i) => (
                      <li key={i} className="card relative p-5 pt-7">
                        <span className="absolute -top-4 left-5 grid h-9 w-9 place-items-center rounded-full border border-ink/10 bg-sun font-display font-bold">{i + 1}</span>
                        <p className="text-lg leading-relaxed"><Marked text={s[l]} /></p>
                      </li>
                    ))}
                  </ol>
                </section>
              )}

              <section className="card mt-10 p-6 sm:p-8">
                <h2 className="font-display text-2xl font-bold">{t("rule")}</h2>
                <p className="mt-3 text-lg leading-relaxed">{topic.rule[l]}</p>
                {topic.table && (
                  <div className="mt-6 overflow-x-auto">
                    <table className="w-full min-w-[480px] border-separate border-spacing-0 overflow-hidden rounded-2xl border border-ink/10 text-left">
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

              {topic.mistake && (
                <section className="mt-10">
                  <h2 className="font-display text-2xl font-bold">{t("mistake")}</h2>
                  <div className="mt-4 grid gap-4 sm:grid-cols-2">
                    <div className="rounded-2xl border-2 border-coral bg-coral-soft p-5">
                      <p className="font-display font-bold text-[#c23a1a]">✗ {t("wrong")}</p>
                      <p className="mt-1 font-display text-xl line-through decoration-coral decoration-2" lang="de">{topic.mistake.wrong}</p>
                    </div>
                    <div className="rounded-2xl border-2 border-mint bg-mint-soft p-5">
                      <p className="font-display font-bold text-[#137a62]">✓ {t("right")}</p>
                      <p className="mt-1 font-display text-xl" lang="de"><Marked text={topic.mistake.right} /></p>
                    </div>
                  </div>
                  <p className="mt-3 text-lg text-ink-soft">{topic.mistake.why[l]}</p>
                </section>
              )}

              {topic.quiz && topic.quiz.length > 0 && (
                <section className="mt-10">
                  <h2 className="font-display text-2xl font-bold">{t("quiz")}</h2>
                  <p className="mt-1 text-ink-soft">{t("quizIntro")}</p>
                  <GrammarQuiz
                    slug={topic.slug}
                    versions={[topic.quiz, ...(EXTRA_QUIZ[topic.slug] ?? [])].map((set) =>
                      set.map((q) => ({ q: q.q, options: q.options, answer: q.answer, why: q.why[l] })),
                    )}
                    labels={{ correct: t("correct"), incorrect: t("incorrect"), score: t.raw("score"), retry: t("retry"), perfect: t("perfect"), version: t.raw("quizVersion") }}
                  />
                </section>
              )}

              <section className="mt-10 flex flex-col items-center gap-6 rounded-3xl border border-ink/10 bg-mint-soft p-6 sm:flex-row sm:p-8">
                <PixelSchnauzer size={110} pose="sit" />
                <div className="flex-1">
                  <h2 className="font-display text-xl font-bold">{t("tip")}</h2>
                  <p className="mt-2 text-lg">{topic.tip[l]}</p>
                </div>
              </section>

              <div className="mt-10 flex flex-wrap items-center gap-4">
                <Link href={`/lernen/ueben/${topic.level.toLowerCase()}`} className="btn btn-primary">{t("practice")} {topic.level}</Link>
                <Link href="/grammatik" className="btn btn-light">{t("back")}</Link>
              </div>
            </>
          )}
        </article>
      </main>
      <Footer />
    </>
  );
}
