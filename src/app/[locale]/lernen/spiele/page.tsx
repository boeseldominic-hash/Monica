import { getTranslations, setRequestLocale } from "next-intl/server";
import { AreaShell } from "@/components/AreaShell";
import { GamesLoader } from "@/components/learn/GamesLoader";
import { checkAccess } from "@/lib/auth";
import VOCAB from "@/content/pool/vokabeln.json";
import { LEVELS } from "@/lib/exercises/types";

export const dynamic = "force-dynamic";

const TEXT_KEYS = [
  "level", "play", "back", "again", "best", "noBest", "localNote", "points", "pointsN", "lives", "gameOver", "wellDone", "newBest",
  "memoryName", "memoryDesc", "memoryHint", "moves", "memoryDone",
  "rainName", "rainDesc", "rainHint", "rainDone",
  "guessName", "guessDesc", "guessHint", "meaning", "solution", "guessDone",
] as const;

/** Spielecke: drei kurze Wortschatz-Spiele je Niveau, Daten aus dem Wortschatz (vokabeln.json). */
export default async function GamesPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  setRequestLocale(locale);
  const t = await getTranslations("games");
  const { access } = await checkAccess("portal");

  // Wörter je Niveau (Goethe-Wortschatz der Stufe dazu), Übersetzung in der Seitensprache (Deutsch zeigt Englisch)
  const src = VOCAB as Record<string, string[][]>;
  const words: Record<string, [string, string][]> = {};
  for (const l of LEVELS) {
    const seen = new Set<string>();
    words[l] = [...(src[l] ?? []), ...(src[`G-${l}`] ?? [])].flatMap(([de, es, en]) => {
      const key = de.trim().toLowerCase();
      if (seen.has(key)) return [];
      seen.add(key);
      return [[de.trim(), locale === "es" ? es : en] as [string, string]];
    });
  }
  const texts = Object.fromEntries(TEXT_KEYS.map((k) => [k, t.raw(k) as string]));
  const show = access === "ok" || access === "preview";

  return (
    <AreaShell title={t("title")} subtitle={t("text")} access={access} allowPreview learnNav>
      {show && (
        <>
          <div data-games={JSON.stringify({ locale, words, t: texts })} />
          <GamesLoader />
        </>
      )}
    </AreaShell>
  );
}
