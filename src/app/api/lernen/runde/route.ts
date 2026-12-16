import { NextResponse } from "next/server";
import { getTranslations } from "next-intl/server";
import { checkAccess } from "@/lib/auth";
import { bankExercises } from "@/content/exercise-bank";
import { generateRound, isGeneratorConfigured, MODEL } from "@/lib/exercises/generate";
import { createdToday, DAILY_LIMIT, recentSentences, saveExercises } from "@/lib/exercises/store";
import { LEVELS, type Exercise } from "@/lib/exercises/types";
import type { Level } from "@/content/grammar";

export const dynamic = "force-dynamic";

type Body = { level?: string; locale?: string; seen?: string[]; recent?: string[] };

/** Liefert eine neue Übungsrunde: von Claude erzeugt oder, ohne API-Schlüssel, aus den Beispielübungen. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as Body;
  const level = LEVELS.find((l) => l === body.level) as Level | undefined;
  const locale = (["es", "de", "en"] as const).find((l) => l === body.locale) ?? "es";
  if (!level) return NextResponse.json({ error: "level" }, { status: 400 });

  const { access, viewer } = await checkAccess("portal");
  if (access === "login") return NextResponse.json({ error: "login" }, { status: 401 });
  if (access === "subscribe" || access === "forbidden") return NextResponse.json({ error: "subscribe" }, { status: 403 });

  const mode = viewer ? "account" : "preview";
  const t = await getTranslations({ locale, namespace: "learn" });
  const instructions = { choice: t("kinds.choice"), gap: t("kinds.gap"), order: t("kinds.order") };

  const fromBank = (reason: "bank" | "fallback") => {
    const seen = new Set(body.seen ?? []);
    const items = bankExercises(level, locale, instructions).filter((e) => !seen.has(e.id));
    return NextResponse.json({ mode, source: reason, exercises: items });
  };

  if (!isGeneratorConfigured) return fromBank("bank");

  try {
    if (viewer && (await createdToday(viewer.id)) >= DAILY_LIMIT) {
      return NextResponse.json({ error: "limit" }, { status: 429 });
    }
    const avoid = viewer ? await recentSentences(viewer.id, level) : (body.recent ?? []).slice(0, 40);
    const items = await generateRound({ level, locale, avoid });
    const exercises: Exercise[] = await saveExercises({ userId: viewer?.id ?? null, level, locale, model: MODEL, items });
    if (exercises.length === 0) return fromBank("fallback");
    return NextResponse.json({ mode, source: "claude", exercises });
  } catch (err) {
    console.error("Übungen konnten nicht erzeugt werden", err);
    return fromBank("fallback");
  }
}
