import { getTranslations } from "next-intl/server";
import { Link } from "@/i18n/navigation";

/** Hinweiskarte: vor der Buchung Monica eine Nachricht schreiben. */
export async function AskMonica() {
  const t = await getTranslations("chat");
  return (
    <div className="card mb-8 flex flex-col items-start gap-4 bg-sky-soft p-5 sm:flex-row sm:items-center" data-ask-monica>
      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-paper">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src="/monica.webp" alt="" className="h-full w-full object-cover object-top" />
      </span>
      <div className="flex-1">
        <p className="font-display text-lg font-bold">{t("askTitle")}</p>
        <p className="text-sm text-ink-soft">{t("askText")}</p>
      </div>
      <Link href="/nachrichten" className="btn btn-primary !py-2.5 text-sm">{t("askCta")}</Link>
    </div>
  );
}
