import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { Link } from "@/i18n/navigation";
import { checkAccess } from "@/lib/auth";
import { GOETHE } from "@/content/goethe";
import { fmtPrice, goetheProduct, priceFor } from "@/lib/pricing";
import { loadPricing } from "@/lib/pricing-server";
import { MODULES_FOR_SALE } from "@/config/site";

export const dynamic = "force-dynamic";

const BG: Record<string, string> = { A1: "bg-mint-soft", A2: "bg-mint", B1: "bg-sky-soft", B2: "bg-sky", C1: "bg-sun-soft", C2: "bg-sun" };

/** Goethe-Prüfungsvorbereitung: Auswahl des Niveaus. */
export default async function GoethePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("goethe");
  const tl = await getTranslations("learnModules");
  const tm = await getTranslations("modules");
  const item = (tm.raw("items") as { title: string; text: string }[])[3];
  // Übersicht mit Plattform-Abo; jede Stufe wird einzeln gebucht
  const { access, viewer } = await checkAccess("portal");
  const pr = await loadPricing(viewer?.id ?? null);
  return (
    <AreaShell title={item.title} subtitle={item.text} access={access} allowPreview learnNav>
      <div className="-mt-4 flex flex-wrap items-center gap-3">
        <Link href="/lernen/module" className="inline-flex min-h-10 items-center font-semibold text-ink-soft hover:text-coral">← {tl("back")}</Link>
        <span className="text-sm text-ink-soft">{t("own")}</span>
      </div>
      <h2 className="mt-8 font-display text-2xl font-bold">{t("choose")}</h2>
      {MODULES_FOR_SALE && <p className="mt-1 text-ink-soft">{t("buyLevels")}</p>}
      <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {GOETHE.map((g) => (
          <Link key={g.level} href={`/lernen/module/goethe/${g.level.toLowerCase()}`} className={`card group block p-6 lift ${BG[g.level]}`}>
            <span className="grid h-12 w-12 place-items-center rounded-xl border border-ink/10 bg-paper font-display text-lg font-bold">{g.level}</span>
            <h3 className="mt-4 font-display text-xl font-bold group-hover:text-coral">{t("levelCard", { level: g.level })}</h3>
            <p className="mt-1 text-ink-soft">{g.exam}</p>
            {viewer?.modules.includes(goetheProduct(g.level)) ? (
              <span className="mt-3 inline-block rounded-full bg-paper px-3 py-1 text-sm font-bold" data-goethe-booked>✓ {t("booked")}</span>
            ) : MODULES_FOR_SALE ? (
              <span className="mt-3 inline-block rounded-full bg-paper px-3 py-1 text-sm font-bold" data-price-level={goetheProduct(g.level)}>
                {t("perLevel", { price: fmtPrice(priceFor(pr, goetheProduct(g.level), viewer?.id ?? null).final) })}
              </span>
            ) : null}
          </Link>
        ))}
      </div>
    </AreaShell>
  );
}
