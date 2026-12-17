import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { AskMonica } from "@/components/chat/AskMonica";
import { LearnDashboard } from "@/components/learn/LearnDashboard";
import { StreakCard } from "@/components/learn/StreakCard";
import { loadActivity } from "@/lib/learn-server";
import { checkAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Lernplattform: nur mit aktivem Abo oder als Admin. Ohne Supabase läuft sie als Vorschau. */
export default async function PortalPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("learn");
  const { access, viewer } = await checkAccess("portal");

  let stats = null;
  let stamps: string[] | null = null;
  if (access === "ok" && viewer) {
    stamps = (await loadActivity(viewer.id)).stamps;
    const supabase = await createClient();
    const { data } = await supabase.from("user_points").select("points, answered, correct").eq("user_id", viewer.id).maybeSingle();
    stats = { points: data?.points ?? 0, answered: data?.answered ?? 0, correct: data?.correct ?? 0 };
  }

  return (
    <AreaShell title={t("title")} subtitle={t("subtitle")} access={access} allowPreview learnNav>
      <LearnDashboard stats={stats} preview={access === "preview"} streak={<StreakCard stamps={stamps} />} />
      <AskMonica variant="portal" className="mt-10" />
    </AreaShell>
  );
}
