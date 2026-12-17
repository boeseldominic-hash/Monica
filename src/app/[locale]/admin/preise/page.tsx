import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { PricingBoard } from "@/components/admin/PricingBoard";
import { checkAccess } from "@/lib/auth";
import { loadPricing } from "@/lib/pricing-server";
import { createAdminClient } from "@/lib/supabase/admin";
import chatDemo from "@/content/chat-demo.json";

export const dynamic = "force-dynamic";

/** Monica: Preise und Rabatte (für alle oder einzelne Schüler). */
export default async function PricesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const tp = await getTranslations("pricingAdmin");
  const { access } = await checkAccess("admin");
  const preview = access === "preview";
  const pricing = await loadPricing("all");
  let students: { id: string; name: string }[] = [];
  const db = access === "ok" ? createAdminClient() : null;
  if (db) {
    const { data } = await db.from("profiles").select("id, full_name, email").eq("role", "student").order("full_name").limit(1000);
    students = (data ?? []).map((s) => ({ id: s.id as string, name: (s.full_name as string | null) || (s.email as string | null) || "?" }));
  } else if (preview) {
    students = chatDemo.map((s) => ({ id: s.id, name: s.name }));
  }
  return (
    <AreaShell title={t("adminTitle")} access={access} allowPreview>
      <AdminTabs active="prices" />
      <h2 className="mb-4 font-display text-3xl font-bold">{tp("title")}</h2>
      {(access === "ok" || preview) && <PricingBoard initial={pricing} students={students} preview={preview} locale={locale} />}
    </AreaShell>
  );
}
