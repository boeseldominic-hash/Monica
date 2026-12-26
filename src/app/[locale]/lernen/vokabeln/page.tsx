import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import type { ArchiveItem } from "@/components/learn/ArchiveList";
import { VocabList } from "@/components/learn/VocabList";
import { checkAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { localize, poolItem } from "@/lib/exercises/pool";
import type { SrsCard } from "@/lib/exercises/srs";
import { loadSrsCards } from "@/lib/learn-server";

export const dynamic = "force-dynamic";

type Row = { exercise_id: string; answer: string; correct: boolean; points: number; created_at: string };

export default async function VocabPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("learn");
  const { access, viewer } = await checkAccess("portal");

  let items: ArchiveItem[] | null = null;
  let srs: Record<string, SrsCard> | null = null;
  if (access === "ok" && viewer) {
    srs = await loadSrsCards(viewer.id);
    const supabase = await createClient();
    // Zuordnen-Übungen haben die ID m-<NIVEAU>-…; nur die brauchen wir
    const { data } = await supabase
      .from("attempts")
      .select("exercise_id, answer, correct, points, created_at")
      .eq("user_id", viewer.id)
      .like("exercise_id", "m-%")
      .order("created_at", { ascending: false })
      .limit(2000)
      .returns<Row[]>();
    const loc = locale as "es" | "de" | "en";
    const instructions = { choice: "", gap: "", order: "", match: "", reading: "", dictation: "", error: "", article: "", sort: "", dialog: "", transform: "", build: "", picture: "", conjugate: "", scramble: "", halves: "", numbers: "", cases: "", opposites: "", pictureWord: "", pictureType: "", listening: "" };
    items = (data ?? []).flatMap((r) => {
      const p = poolItem(r.exercise_id);
      return p ? [{ ex: localize(p, loc, instructions), given: r.answer, correct: r.correct, points: r.points, at: r.created_at }] : [];
    });
  }

  return (
    <AreaShell title={t("vocabTitle")} subtitle={t("vocabText")} access={access} allowPreview learnNav>
      <VocabList items={items} srs={srs} />
    </AreaShell>
  );
}
