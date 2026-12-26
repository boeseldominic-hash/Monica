import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ArchiveList, type ArchiveItem } from "@/components/learn/ArchiveList";
import { checkAccess } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { localize, poolItem } from "@/lib/exercises/pool";

export const dynamic = "force-dynamic";

type Row = { exercise_id: string; answer: string; correct: boolean; points: number; created_at: string };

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
      .select("exercise_id, answer, correct, points, created_at")
      .eq("user_id", viewer.id)
      .order("created_at", { ascending: false })
      .limit(300)
      .returns<Row[]>();
    const loc = locale as "es" | "de" | "en";
    const instructions = { choice: t("kinds.choice"), gap: t("kinds.gap"), order: t("kinds.order"), match: t("kinds.match"), reading: t("kinds.reading"), dictation: t("kinds.dictation"), error: t("kinds.error"), article: t("kinds.article"), sort: t("kinds.sort"), dialog: t("kinds.dialog"), transform: t("kinds.transform"), build: t("kinds.build"), picture: t("kinds.picture"), conjugate: t("kinds.conjugate"), scramble: t("kinds.scramble"), halves: t("kinds.halves"), numbers: t("kinds.numbers"), cases: t("kinds.cases"), opposites: t("kinds.opposites"), pictureWord: t("kinds.pictureWord"), pictureType: t("kinds.pictureType"), listening: t("kinds.listening") };
    items = (data ?? []).flatMap((r) => {
      const p = poolItem(r.exercise_id);
      return p ? [{ ex: localize(p, loc, instructions), given: r.answer, correct: r.correct, points: r.points, at: r.created_at }] : [];
    });
  }

  return (
    <AreaShell title={t("archiveTitle")} subtitle={t("archiveText")} access={access} allowPreview learnNav>
      <ArchiveList items={items} />
    </AreaShell>
  );
}
