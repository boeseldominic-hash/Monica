import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { LoginForm } from "@/components/LoginForm";
import { bookingUrl } from "@/config/site";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function LoginPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  return (
    <>
      <Header bookingUrl={bookingUrl} />
      <main className="dotted-bg">
        <div className="mx-auto max-w-md px-5 py-20">
          <div className="flex justify-center">
            <PixelSchnauzer size={130} />
          </div>
          <div className="card mt-4 p-8">
            <h1 className="font-display text-4xl font-extrabold">{t("title")}</h1>
            <p className="mt-2 text-ink-soft">{t("subtitle")}</p>
            {isSupabaseConfigured ? (
              <LoginForm locale={locale} />
            ) : (
              <p className="mt-6 rounded-2xl border-2 border-dashed border-ink bg-sun-soft p-4 text-sm font-semibold">{t("notConfigured")}</p>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
