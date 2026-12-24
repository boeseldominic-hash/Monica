import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { LoginForm } from "@/components/LoginForm";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export default async function LoginPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ error?: string }> }) {
  const { locale } = await params;
  const { error } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("auth");
  return (
    <>
      <Header />
      <main className="dotted-bg">
        <div className="mx-auto max-w-md px-5 py-20">
          <div className="flex justify-center">
            <PixelSchnauzer size={130} />
          </div>
          <div className="card mt-4 p-8">
            <h1 className="font-display text-4xl font-bold">{t("title")}</h1>
            <p className="mt-2 text-ink-soft">{t("subtitle")}</p>
            {error && (
              <p className="mt-4 rounded-2xl bg-coral-soft p-4 text-sm font-semibold" data-login-error>
                {t("linkFailed")}
              </p>
            )}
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
