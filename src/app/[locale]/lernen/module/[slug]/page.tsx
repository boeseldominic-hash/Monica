import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ExerciseRound } from "@/components/learn/ExerciseRound";
import { Link } from "@/i18n/navigation";
import { checkAccess } from "@/lib/auth";
import { PRO_MODULES } from "@/content/modules";
import vocab from "@/content/pool/vokabeln.json";

export const dynamic = "force-dynamic";

/** Ein Fachmodul (Medizin, Technik, Recht): Übungsrunde und Fachwortschatz. */
export default async function ProModulePage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const { locale, slug } = await params;
  setRequestLocale(locale);
  const mod = PRO_MODULES.find((m) => m.slug === slug);
  if (!mod) notFound();
  const t = await getTranslations("learnModules");
  const tm = await getTranslations("modules");
  const item = (tm.raw("items") as { title: string; text: string }[])[mod.index];
  const words = ((vocab as unknown as Record<string, [string, string, string][]>)[mod.track] ?? []).slice().sort((a, b) => strip(a[0]).localeCompare(strip(b[0]), "de"));
  const col = locale === "en" ? 2 : 1;
  const { access } = await checkAccess(mod.key);

  return (
    <AreaShell title={item.title} subtitle={item.text} access={access} allowPreview learnNav>
      <div className="-mt-4 flex flex-wrap items-center gap-3">
        <Link href="/lernen/module" className="inline-flex min-h-10 items-center font-semibold text-ink-soft hover:text-coral">← {t("back")}</Link>
        <span className="text-sm text-ink-soft">{t("draft")}</span>
      </div>

      <section className="mt-8">
        <h2 className="font-display text-2xl font-bold">{t("practice")}</h2>
        <p className="mt-1 text-ink-soft">{t("practiceText")}</p>
        <div className="mt-6">
          <ExerciseRound level={mod.track} />
        </div>
      </section>

      <section className="mt-14">
        <h2 className="font-display text-2xl font-bold">{t("glossary")}</h2>
        <p className="mt-1 text-ink-soft">{t("glossaryCount", { n: words.length })}</p>
        <dl className="card mt-5 grid gap-x-8 p-5 sm:grid-cols-2 sm:p-6">
          {words.map((w) => (
            <div key={w[0]} className="flex items-baseline justify-between gap-4 border-b border-ink/10 py-2">
              <dt className="font-semibold" lang="de">{w[0]}</dt>
              <dd className="text-right text-ink-soft">{locale === "de" ? `${w[1]} · ${w[2]}` : w[col]}</dd>
            </div>
          ))}
        </dl>
      </section>
    </AreaShell>
  );
}

/** Für die Sortierung: Artikel vorne ignorieren. */
function strip(s: string) {
  return s.replace(/^(der|die|das|sich) /, "");
}
