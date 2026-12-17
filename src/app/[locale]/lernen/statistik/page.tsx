import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ProgressStats } from "@/components/learn/ProgressStats";
import { checkAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { isListening, poolItem } from "@/lib/exercises/pool";
import type { StatEntry } from "@/lib/exercises/stats";

export const dynamic = "force-dynamic";

type Row = { exercise_id: string; level: string; correct: boolean; points: number; created_at: string };

/** Mein Fortschritt: Lernstatistik des Schülers. */
export default async function StatsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("stats");
  const { access, viewer } = await checkAccess("portal");

  let entries: StatEntry[] | null = null;
  let totals: { points: number; answered: number; correct: number } | null = null;
  if (access === "ok" && viewer) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("attempts")
      .select("exercise_id, level, correct, points, created_at")
      .eq("user_id", viewer.id)
      .order("created_at", { ascending: false })
      .limit(5000)
      .returns<Row[]>();
    entries = (data ?? []).map((r) => {
      const p = poolItem(r.exercise_id);
      // Übungen aus dem Regel-Generator stehen nicht im Vorrat und sind Auswahl- oder Lückenübungen
      const kind = p ? (isListening(p) ? "listening" : p.kind) : "choice";
      return { level: r.level, kind, correct: r.correct, points: r.points, at: r.created_at };
    });
    totals = { points: entries.reduce((s, e) => s + e.points, 0), answered: entries.length, correct: entries.filter((e) => e.correct).length };
  }

  return (
    <AreaShell title={t("title")} subtitle={t("subtitle")} access={access} allowPreview learnNav>
      <ProgressStats entries={entries} totals={totals} />
    </AreaShell>
  );
}
