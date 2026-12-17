import type { Metadata } from "next";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PlacementTest } from "@/components/PlacementTest";

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "placement" });
  return { title: `${t("title")} · Deutsch con Monica`, description: t("subtitle") };
}

/** Öffentlicher Einstufungstest (ohne Anmeldung). */
export default async function PlacementPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations();
  return (
    <>
      <Header />
      <main className="dotted-bg">
        <div className="mx-auto max-w-5xl px-5 py-16">
          <span className="inline-block rounded-full bg-sun-soft px-3.5 py-1 text-sm font-bold">{t("placement.kicker")}</span>
          <h1 className="mt-4 font-display text-4xl font-semibold break-words sm:text-6xl">{t("placement.title")}</h1>
          <p className="mt-4 max-w-2xl text-lg text-ink-soft">{t("placement.subtitle")}</p>
          <div className="mt-10">
            <PlacementTest levelInfo={t.raw("levels.items") as { code: string; name: string; text: string }[]} />
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
