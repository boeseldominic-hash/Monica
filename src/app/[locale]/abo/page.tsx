import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { SubscribeBoard, type ActiveSub } from "@/components/billing/SubscribeBoard";
import { checkAccess } from "@/lib/auth";
import { loadPricing } from "@/lib/pricing-server";
import { createAdminClient } from "@/lib/supabase/admin";
import { isStripeConfigured } from "@/lib/stripe";
import { paypalMeName } from "@/lib/paypal";

export const dynamic = "force-dynamic";

/** Plattform-Abo mit Zusatzmodulen abschließen oder verwalten. */
export default async function SubscriptionPage({ params, searchParams }: { params: Promise<{ locale: string }>; searchParams: Promise<{ bezahlt?: string }> }) {
  const { locale } = await params;
  const { bezahlt } = await searchParams;
  setRequestLocale(locale);
  const t = await getTranslations("subscription");
  const { access, viewer } = await checkAccess("account");
  const pricing = await loadPricing(viewer?.id ?? null);
  let active: ActiveSub | null = null;
  let packUntil: string | null = null;
  const db = viewer ? createAdminClient() : null;
  if (db && viewer) {
    const [{ data: sub }, { data: pk }] = await Promise.all([
      db.from("subscriptions").select("status, products, current_period_end, cancel_at_period_end, interval, amount_usd").eq("student_id", viewer.id).in("status", ["active", "trialing", "past_due"]).order("updated_at", { ascending: false }).limit(1).maybeSingle(),
      db.from("packages").select("valid_until").eq("student_id", viewer.id).eq("paid", true).gt("valid_until", new Date().toISOString()).order("valid_until", { ascending: false }).limit(1).maybeSingle(),
    ]);
    if (sub) active = { status: sub.status, products: sub.products ?? [], periodEnd: sub.current_period_end, cancelAtPeriodEnd: sub.cancel_at_period_end, interval: sub.interval, amount: sub.amount_usd == null ? null : Number(sub.amount_usd) };
    packUntil = (pk?.valid_until as string | undefined) ?? null;
  }
  return (
    // Seite für alle sichtbar; angemeldet wird erst zum Bezahlen
    <AreaShell title={t("title")} subtitle={t("subtitle")} access={access === "login" ? "ok" : access} allowPreview learnNav>
      <SubscribeBoard
        locale={locale}
        preview={access === "preview"}
        loggedIn={Boolean(viewer)}
        pricing={pricing}
        studentId={viewer?.id ?? null}
        active={active}
        packUntil={packUntil}
        paid={bezahlt === "1"}
        canStripe={isStripeConfigured}
        paypalMe={paypalMeName()}
      />
    </AreaShell>
  );
}
