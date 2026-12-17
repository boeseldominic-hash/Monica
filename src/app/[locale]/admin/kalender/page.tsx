import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { AdminCalendar } from "@/components/booking/AdminCalendar";
import { checkAccess } from "@/lib/auth";
import { loadAdminData } from "@/lib/booking/server";

export const dynamic = "force-dynamic";

/** Monicas Kalender: alle Stunden und Auszeiten. */
export default async function AdminCalendarPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const { access } = await checkAccess("admin");
  const data = access === "ok" ? await loadAdminData() : null;
  return (
    <AreaShell title={t("adminTitle")} access={access} allowPreview>
      <AdminTabs active="calendar" />
      <AdminCalendar locale={locale} preview={access === "preview"} initial={data?.bookings ?? []} timeOff={data?.timeOff ?? []} />
    </AreaShell>
  );
}
