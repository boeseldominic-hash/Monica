import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { checkAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

/** Lernplattform: nur mit aktivem Abo oder als Admin (Phase 2). */
export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const { access } = await checkAccess("portal");
  return (
    <AreaShell title={t("portalTitle")} access={access}>
      <p className="text-lg">{t("preview")}</p>
    </AreaShell>
  );
}
