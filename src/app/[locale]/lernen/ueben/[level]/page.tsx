import { notFound } from "next/navigation";
import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { ExerciseRound } from "@/components/learn/ExerciseRound";
import { checkAccess } from "@/lib/auth";
import { LEVELS } from "@/lib/exercises/types";

export const dynamic = "force-dynamic";

export default async function PracticePage({ params }: { params: Promise<{ locale: string; level: string }> }) {
  const { locale, level: raw } = await params;
  setRequestLocale(locale);
  const level = LEVELS.find((l) => l === raw.toUpperCase());
  if (!level) notFound();
  const t = await getTranslations("learn");
  const { access } = await checkAccess("portal");
  return (
    <AreaShell title={`${level} · ${t(`levelNames.${level}`)}`} access={access} allowPreview learnNav>
      <ExerciseRound level={level} />
    </AreaShell>
  );
}
