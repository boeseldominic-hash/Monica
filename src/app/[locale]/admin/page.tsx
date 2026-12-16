import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell, PlaceholderCards } from "@/components/AreaShell";
import { checkAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Admin-Bereich: nur Monica (Rolle admin). */
export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const { access } = await checkAccess("admin");
  return (
    <AreaShell title={t("adminTitle")} access={access}>
      <PlaceholderCards labels={t.raw("admin") as string[]} />
    </AreaShell>
  );
}
