import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { MyBookings } from "@/components/booking/MyBookings";
import { Link } from "@/i18n/navigation";
import { ProfileForm } from "@/components/booking/ProfileForm";
import { ReferralCard } from "@/components/booking/ReferralCard";
import { createClient } from "@/lib/supabase/server";
import { checkAccess } from "@/lib/auth";
import { loadStudentData } from "@/lib/booking/server";
import { isStripeConfigured } from "@/lib/stripe";
import { paypalMeName } from "@/lib/paypal";

export const dynamic = "force-dynamic";

export default async function StudentPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ bezahlt?: string }> }) {
  const { locale } = await params;
  const { bezahlt } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const tb = await getTranslations("booking");
  const tp = await getTranslations("newPassword");
  const { access, viewer } = await checkAccess("account");
  const data = viewer ? await loadStudentData(viewer.id) : { bookings: [], credits: 0 };
  let profile = { name: viewer?.fullName ?? "", level: null as string | null, locale };
  if (viewer) {
    const supabase = await createClient();
    const { data: p } = await supabase.from("profiles").select("level, preferred_locale").eq("id", viewer.id).single();
    profile = { ...profile, level: p?.level ?? null, locale: p?.preferred_locale ?? locale };
  }
  // Empfehlungscode (erst nach der ersten Zahlung) und wie viele schon gekommen sind
  let refCode: string | null = null;
  const refStats = { invited: 0, rewarded: 0 };
  if (viewer) {
    const supabase = await createClient();
    const [{ data: c }, { data: refs }] = await Promise.all([
      supabase.rpc("my_referral_code"),
      supabase.from("referrals").select("status").eq("referrer_id", viewer.id),
    ]);
    refCode = (c as string | null) ?? null;
    refStats.invited = refs?.length ?? 0;
    refStats.rewarded = refs?.filter((r) => r.status === "rewarded").length ?? 0;
  } else if (access === "preview") {
    // Vorschau: Beispielcode, damit man die Karte sieht
    refCode = "ANA25";
    Object.assign(refStats, { invited: 2, rewarded: 1 });
  }
  return (
    <AreaShell title={tb("mine.title")} subtitle={viewer ? t("hello", { name: viewer.fullName ?? viewer.email ?? "" }) : undefined} access={access} allowPreview learnNav>
      <div className="grid gap-10">
        <MyBookings locale={locale} preview={access === "preview"} initial={data.bookings} credits={data.credits} canPay={isStripeConfigured || access === "preview"} paypalMe={paypalMeName()} paid={bezahlt === "1"} />
        {(viewer || access === "preview") && <ReferralCard locale={locale} preview={access === "preview"} code={refCode} stats={refStats} />}
        <ProfileForm preview={access === "preview"} initial={profile} />
        {viewer && (
          <Link href="/passwort" className="justify-self-start text-sm font-semibold underline decoration-coral underline-offset-4" data-password-link>
            {tp("profileLink")}
          </Link>
        )}
      </div>
    </AreaShell>
  );
}
