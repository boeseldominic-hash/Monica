import { getTranslations, setRequestLocale } from "next-intl/server";
import { Header } from "@/components/Header";
import { LearnNav } from "@/components/LearnNav";
import { Footer } from "@/components/Footer";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { NewPasswordForm } from "@/components/NewPasswordForm";
import { Link } from "@/i18n/navigation";
import { getViewer } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Neues Passwort festlegen (Ziel des Links aus "Passwort vergessen", auch aus dem Profil erreichbar). */
export default async function NewPasswordPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("newPassword");
  const ta = await getTranslations("auth");
  const viewer = await getViewer();
  return (
    <>
      <Header />
      {viewer && <LearnNav />}
      <main className="dotted-bg">
        <div className="mx-auto max-w-md px-5 py-20">
          <div className="flex justify-center">
            <PixelSchnauzer size={130} />
          </div>
          <div className="card mt-4 p-8">
            <h1 className="font-display text-4xl font-bold">{t("title")}</h1>
            <p className="mt-2 text-ink-soft">{t("text")}</p>
            {viewer ? (
              <NewPasswordForm />
            ) : (
              <div className="mt-6 grid gap-3">
                <p className="rounded-2xl bg-coral-soft p-4 text-sm font-semibold">{ta("linkFailed")}</p>
                <Link href="/login" className="btn btn-primary justify-self-start">{ta("title")}</Link>
              </div>
            )}
          </div>
        </div>
      </main>
      <Footer />
    </>
  );
}
