import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AdminTabs } from "@/components/admin/AdminTabs";
import { AccessAdmin } from "@/components/admin/AccessAdmin";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { GRANT_ITEMS, type AccessRow, type GrantItem } from "@/lib/access-grant";
import chatDemo from "@/content/chat-demo.json";

export const dynamic = "force-dynamic";

const DAY = 86400_000;

/** Monica: Plattform und Module von Hand freischalten (Barzahlung, frühere Zahlung). */
export default async function AccessPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("area");
  const ta = await getTranslations("grant");
  const { access } = await checkAccess("admin");
  const preview = access === "preview";
  let rows: AccessRow[] = [];
  const db = access === "ok" ? createAdminClient() : null;
  if (db) {
    const { data } = await db
      .from("profiles")
      .select("id, full_name, email, portal_access_until, module_access")
      .eq("role", "student")
      .order("created_at", { ascending: false })
      .limit(2000);
    rows = (data ?? []).map((p) => {
      const mods = (p.module_access ?? {}) as Record<string, string>;
      const until: AccessRow["until"] = {};
      if (p.portal_access_until) until.portal = p.portal_access_until as string;
      for (const k of GRANT_ITEMS) if (k !== "portal" && mods[k]) until[k as GrantItem] = mods[k];
      return { id: p.id as string, name: (p.full_name as string | null) || "", email: (p.email as string | null) ?? null, until };
    });
  } else if (preview) {
    const now = Date.now();
    rows = chatDemo.map((c, i) => ({
      id: c.id,
      name: c.name,
      email: null,
      until: i === 1 ? { portal: new Date(now + 40 * DAY).toISOString(), goetheB1: new Date(now + 40 * DAY).toISOString() } : i === 2 ? { portal: new Date(now - 5 * DAY).toISOString() } : {},
    }));
  }
  return (
    <AreaShell title={t("adminTitle")} access={access} allowPreview>
      <AdminTabs active="access" />
      <h2 className="mb-4 font-display text-3xl font-bold">{ta("title")}</h2>
      {(access === "ok" || preview) && <AccessAdmin initial={rows} preview={preview} locale={locale} />}
    </AreaShell>
  );
}
