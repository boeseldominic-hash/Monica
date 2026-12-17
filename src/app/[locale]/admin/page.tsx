import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { AdminBoard } from "@/components/booking/AdminBoard";
import { checkAccess } from "@/lib/auth";
import { loadAdminData } from "@/lib/booking/server";
import { DEMO_AVAILABILITY } from "@/lib/booking/slots";

export const dynamic = "force-dynamic";

/** Admin-Bereich: nur Monica (Rolle admin). */
export default async function AdminPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const { access } = await checkAccess("admin");
  const data = access === "ok" ? await loadAdminData() : null;
  return (
    <AreaShell title={t("adminTitle")} access={access} allowPreview>
      <AdminTabs active="bookings" />
      <AdminBoard
        locale={locale}
        preview={access === "preview"}
        initial={data?.bookings ?? []}
        availability={data?.availability ?? DEMO_AVAILABILITY}
        meet={data?.meet ?? {}}
        students={data?.students ?? []}
      />
    </AreaShell>
  );
}
