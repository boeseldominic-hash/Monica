import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { MyBookings } from "@/components/booking/MyBookings";
import { checkAccess } from "@/lib/auth";
import { loadStudentData } from "@/lib/booking/server";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const tb = await getTranslations("booking");
  const { access, viewer } = await checkAccess("account");
  const data = viewer ? await loadStudentData(viewer.id) : { bookings: [], credits: 0 };
  return (
    <AreaShell title={tb("mine.title")} subtitle={viewer ? t("hello", { name: viewer.fullName ?? viewer.email ?? "" }) : undefined} access={access} allowPreview>
      <MyBookings locale={locale} preview={access === "preview"} initial={data.bookings} credits={data.credits} />
    </AreaShell>
  );
}
