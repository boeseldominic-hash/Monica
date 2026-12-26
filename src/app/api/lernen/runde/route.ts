import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";
import { checkAccess } from "@/lib/auth";
import { drawRound, localize, poolSize } from "@/lib/exercises/pool";
import { moduleOf, TRACKS, type Track } from "@/lib/exercises/types";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

type Body = { level?: string; locale?: string; seen?: string[]; size?: number };

/** Liefert eine Runde aus dem Übungsvorrat. Keine KI, keine Kosten. Gelöste Übungen kommen nicht wieder. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const level = TRACKS.find((l) => l === body.level) as Track | undefined;
  const locale = (["es", "de", "en"] as const).find((l) => l === body.locale) ?? "es";
  if (!level) return NextResponse.json({ error: "level" }, { status: 400 });

  const { access, viewer } = await checkAccess(moduleOf(level));
  if (access === "login") return NextResponse.json({ error: "login" }, { status: 401 });
  if (access === "subscribe" || access === "forbidden") return NextResponse.json({ error: "subscribe" }, { status: 403 });

  // Mit Konto zählt, was in der Datenbank steht; in der Vorschau, was der Browser schickt.
  let seen = new Set((body.seen ?? []).filter((s) => typeof s === "string"));
  const db = createAdminClient();
  if (viewer && db) {
    const { data } = await db.from("attempts").select("exercise_id").eq("user_id", viewer.id).eq("level", level);
    seen = new Set((data ?? []).map((r) => r.exercise_id as string));
  }

  const t = await getTranslations({ locale, namespace: "learn" });
  const instructions = { choice: t("kinds.choice"), gap: t("kinds.gap"), order: t("kinds.order"), match: t("kinds.match"), reading: t("kinds.reading"), dictation: t("kinds.dictation"), error: t("kinds.error"), article: t("kinds.article"), sort: t("kinds.sort"), dialog: t("kinds.dialog"), transform: t("kinds.transform"), build: t("kinds.build"), picture: t("kinds.picture"), conjugate: t("kinds.conjugate"), scramble: t("kinds.scramble"), halves: t("kinds.halves"), numbers: t("kinds.numbers"), cases: t("kinds.cases"), opposites: t("kinds.opposites"), pictureWord: t("kinds.pictureWord"), pictureType: t("kinds.pictureType"), listening: t("kinds.listening") };
  // size nur für den Export der statischen Vorschau (ohne Konto)
  const size = !viewer && typeof body.size === "number" ? Math.min(Math.max(body.size, 1), 60) : undefined;
  const exercises = drawRound(level, seen, size).map((p) => localize(p, locale, instructions));
  return NextResponse.json({ mode: viewer ? "account" : "preview", total: poolSize(level), exercises });
}
