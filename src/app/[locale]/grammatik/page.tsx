import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { bookingUrl } from "@/config/site";

export default async function GrammarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  return (
    <>
      <Header bookingUrl={bookingUrl} />
      <main className="dotted-bg">
        <div className="mx-auto flex max-w-4xl flex-col items-center gap-8 px-5 py-24 text-center">
          <PixelSchnauzer size={180} bubbles={["der · die · das"]} />
          <h1 className="font-display text-5xl font-extrabold tracking-tight">{t("grammarTitle")}</h1>
          <p className="max-w-xl text-lg text-ink-soft">{t("grammarText")}</p>
        </div>
      </main>
      <Footer />
    </>
  );
}
