import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ModuleCards } from "@/components/ModuleCards";
import { MODULE_SLUGS } from "@/content/modules";

/** Zusatzmodule in der Lernplattform: Übersicht mit Preisen und Link in jedes Modul. Für alle sichtbar. */
export default async function ModulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("learnModules");
  const tm = await getTranslations("modules");
  const items = tm.raw("items") as { title: string; text: string }[];
  return (
    <AreaShell title={t("title")} subtitle={t("subtitle")} access="ok" learnNav>
      <div className="-mt-4">
        <ModuleCards items={items} hrefs={MODULE_SLUGS.map((s) => `/lernen/module/${s}`)} openLabel={t("open")} />
      </div>
    </AreaShell>
  );
}
