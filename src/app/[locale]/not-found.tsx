import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";

export default async function NotFound() {
  const t = await getTranslations("notFound");
  return (
    <>
      <Header />
      <main className="dotted-bg">
        <div className="mx-auto flex max-w-xl flex-col items-center px-5 py-20 text-center">
          <PixelSchnauzer size={150} pose="sit" bubbles={["¿?", "404"]} className="mt-10" />
          <h1 className="mt-6 font-display text-4xl font-semibold sm:text-5xl">{t("title")}</h1>
          <p className="mt-4 text-lg text-ink-soft">{t("text")}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href="/" className="btn btn-primary">{t("home")}</Link>
            <Link href="/lernen" className="btn btn-light">{t("platform")}</Link>
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
