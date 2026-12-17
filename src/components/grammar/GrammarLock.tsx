import { getLocale, getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";
import { PixelSchnauzer } from "@/components/PixelSchnauzer";
import { bookHref } from "@/config/site";
import type { Access } from "@/lib/auth";

/** Hinweis statt Inhalt: Grammatikportal nur mit Abo oder bezahlter Unterrichtsstunde. */
export async function GrammarLock({ access }: { access: Access }) {
  const t = await getTranslations("grammar");
  const locale = await getLocale();
  return (
    <div className="card mt-10 flex flex-col items-center gap-6 bg-paper p-8 text-center sm:flex-row sm:text-left" data-grammar-lock={access}>
      <PixelSchnauzer size={140} pose="sit" prop="glasses" className="shrink-0" />
      <div>
        <h2 className="font-display text-2xl font-bold">🔒 {t("lockTitle")}</h2>
        <p className="mt-2 text-lg text-ink-soft">{t("lockText")}</p>
        <div className="mt-5 flex flex-wrap justify-center gap-3 sm:justify-start">
          <Link href="/abo" className="btn btn-primary">{t("lockAbo")}</Link>
          <a href={bookHref(locale, "lesson")} className="btn btn-light">{t("lockLesson")}</a>
        </div>
        {access === "login" && (
          <Link href="/login" className="mt-4 inline-block font-semibold text-ink-soft underline underline-offset-4 hover:text-coral">
            {t("lockLogin")}
          </Link>
        )}
      </div>
    </div>
  );
}
