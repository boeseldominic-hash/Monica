import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { ReferralAdmin, type ReferralRow } from "@/components/admin/ReferralAdmin";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import chatDemo from "@/content/chat-demo.json";

export const dynamic = "force-dynamic";

const DAY = 86400_000;

/** Monica: Übersicht über das Empfehlungsprogramm. */
export default async function ReferralsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const tr = await getTranslations("referral.admin");
  const { access } = await checkAccess("admin");
  const preview = access === "preview";
  let rows: ReferralRow[] = [];
  const db = access === "ok" ? createAdminClient() : null;
  if (db) {
    const { data } = await db.from("referrals").select("referred_id, referrer_id, status, void_reason, created_at, rewarded_at").order("created_at", { ascending: false }).limit(500);
    const ids = [...new Set((data ?? []).flatMap((r) => [r.referred_id as string, r.referrer_id as string]))];
    const { data: people } = ids.length ? await db.from("profiles").select("id, full_name, email").in("id", ids) : { data: [] };
    const name = new Map((people ?? []).map((p) => [p.id as string, (p.full_name as string | null) || (p.email as string | null) || "?"]));
    rows = (data ?? []).map((r) => ({
      referredId: r.referred_id as string,
      referred: name.get(r.referred_id as string) ?? "?",
      referrer: name.get(r.referrer_id as string) ?? "?",
      status: r.status as ReferralRow["status"],
      voidReason: (r.void_reason as string | null) ?? null,
      createdAt: r.created_at as string,
      rewardedAt: (r.rewarded_at as string | null) ?? null,
    }));
  } else if (preview) {
    // Beispieldaten für die Vorschau
    const now = Date.now();
    const [a, b, c] = chatDemo;
    rows = [
      { referredId: "demo-r1", referred: a.name, referrer: b.name, status: "pending", voidReason: null, createdAt: new Date(now - 3 * DAY).toISOString(), rewardedAt: null },
      { referredId: "demo-r2", referred: c.name, referrer: b.name, status: "rewarded", voidReason: null, createdAt: new Date(now - 20 * DAY).toISOString(), rewardedAt: new Date(now - 12 * DAY).toISOString() },
      { referredId: "demo-r3", referred: "Mateo Ruiz", referrer: c.name, status: "void", voidReason: "same_card", createdAt: new Date(now - 40 * DAY).toISOString(), rewardedAt: null },
    ];
  }
  return (
    <AreaShell title={t("adminTitle")} access={access} allowPreview>
      <AdminTabs active="referrals" />
      <h2 className="mb-4 font-display text-3xl font-bold">{tr("title")}</h2>
      {(access === "ok" || preview) && <ReferralAdmin initial={rows} preview={preview} locale={locale} />}
    </AreaShell>
  );
}
