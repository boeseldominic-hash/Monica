import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { InsightsBoard } from "@/components/admin/InsightsBoard";
import { checkAccess } from "@/lib/auth";
import { loadInsights } from "@/lib/insights";

export const dynamic = "force-dynamic";

/** Kennzahlen für Monica: Einnahmen, Abos, Termine, Lernfortschritt. */
export default async function InsightsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const { access } = await checkAccess("admin");
  const data = access === "ok" || access === "preview" ? await loadInsights() : null;
  return (
    <AreaShell title={t("adminTitle")} access={access} allowPreview>
      <AdminTabs active="insights" />
      {data && <InsightsBoard data={data} locale={locale} />}
    </AreaShell>
  );
}
