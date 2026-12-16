import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ArchiveList, type ArchiveItem } from "@/components/learn/ArchiveList";
import { checkAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import type { ExerciseContent } from "@/lib/exercises/types";
import type { Level } from "@/content/grammar";

export const dynamic = "force-dynamic";

type Row = {
  answer: string;
  correct: boolean;
  points: number;
  created_at: string;
  exercises: { id: string; level: Level; content: ExerciseContent } | null;
};

export default async function ArchivePage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("learn");
  const { access, viewer } = await checkAccess("portal");

  let items: ArchiveItem[] | null = null;
  if (access === "ok" && viewer) {
    const supabase = await createClient();
    const { data } = await supabase
      .from("attempts")
      .select("answer, correct, points, created_at, exercises(id, level, content)")
      .eq("user_id", viewer.id)
      .order("created_at", { ascending: false })
      .limit(300)
      .returns<Row[]>();
    items = (data ?? [])
      .filter((r) => r.exercises)
      .map((r) => ({
        ex: { ...r.exercises!.content, id: r.exercises!.id, level: r.exercises!.level },
        given: r.answer,
        correct: r.correct,
        points: r.points,
        at: r.created_at,
      }));
  }

  return (
    <AreaShell title={t("archiveTitle")} subtitle={t("archiveText")} access={access} allowPreview>
      <ArchiveList items={items} />
    </AreaShell>
  );
}
