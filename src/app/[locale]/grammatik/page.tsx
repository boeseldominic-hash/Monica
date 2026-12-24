import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { LearnNav } from "@/components/LearnNav";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { GrammarBrowser } from "@/components/grammar/GrammarBrowser";
import { CATEGORIES, grammarTopics, type L } from "@/content/grammar";
import { GrammarLock } from "@/components/grammar/GrammarLock";
import { checkAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function GrammarIndex({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("grammar");
  const l = locale as keyof L;
  const used = new Set(grammarTopics.map((g) => g.category));
  const { access } = await checkAccess("grammar");

  return (
    <>
      <Header />
      <LearnNav />
      <main className="dotted-bg">
        <div className="mx-auto max-w-6xl px-5 py-16">
          <div className="flex flex-col items-start gap-8 md:flex-row md:items-end md:justify-between">
            <div className="max-w-2xl">
              <h1 className="font-display text-4xl font-semibold break-words sm:text-6xl">{t("title")}</h1>
              <p className="mt-4 text-lg text-ink-soft">{t("subtitle")}</p>
            </div>
            <PixelSchnauzer size={150} pose="sit" prop="glasses" bubbles={["der · die · das", "Dativ?", "Partizip!"]} className="mt-8 md:mt-0" />
          </div>
          {access !== "ok" && access !== "preview" && <GrammarLock access={access} />}
          <GrammarBrowser
            topics={grammarTopics.map((g) => ({ slug: g.slug, level: g.level, cat: g.category ?? "satz", title: g.title[l], summary: g.summary[l] }))}
            cats={CATEGORIES.filter((c) => used.has(c)).map((c) => ({ key: c, label: t(`categories.${c}`) }))}
            labels={{ level: t("filterLevel"), topic: t("filterTopic"), all: t("all"), count: t.raw("count"), empty: t("empty") }}
          />
        </div>
      </main>
      <Footer />
    </>
  );
}
