import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell, PlaceholderCards } from "@/components/AreaShell";
import { checkAccess } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const { access, viewer } = await checkAccess("account");
  return (
    <AreaShell title={t("studentTitle")} access={access}>
      <p className="mb-6 text-lg">{t("hello", { name: viewer?.fullName ?? viewer?.email ?? "" })}</p>
      <PlaceholderCards labels={t.raw("student") as string[]} />
    </AreaShell>
  );
}
