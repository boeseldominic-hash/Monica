import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { MyBookings } from "@/components/booking/MyBookings";
import { ProfileForm } from "@/components/booking/ProfileForm";
import { createClient } from "@/lib/supabase/server";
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
  let profile = { name: viewer?.fullName ?? "", level: null as string | null, locale };
  if (viewer) {
    const supabase = await createClient();
    const { data: p } = await supabase.from("profiles").select("level, preferred_locale").eq("id", viewer.id).single();
    profile = { ...profile, level: p?.level ?? null, locale: p?.preferred_locale ?? locale };
  }
  return (
    <AreaShell title={tb("mine.title")} subtitle={viewer ? t("hello", { name: viewer.fullName ?? viewer.email ?? "" }) : undefined} access={access} allowPreview>
      <div className="grid gap-10">
        <MyBookings locale={locale} preview={access === "preview"} initial={data.bookings} credits={data.credits} />
        <ProfileForm preview={access === "preview"} initial={profile} />
      </div>
    </AreaShell>
  );
}
