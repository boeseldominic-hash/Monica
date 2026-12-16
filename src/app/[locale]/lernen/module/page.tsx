import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ModuleCards } from "@/components/ModuleCards";

/** Zusatzmodule in der Lernplattform. Inhalte folgen; bis dahin Übersicht mit Preisen. Für alle sichtbar. */
export default async function ModulesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("learnModules");
  const tm = await getTranslations("modules");
  const items = tm.raw("items") as { title: string; text: string }[];
  return (
    <AreaShell title={t("title")} subtitle={t("subtitle")} access="ok" learnNav>
      <div className="-mt-4">
        <ModuleCards items={items} note={t("soon")} />
      </div>
    </AreaShell>
  );
}
