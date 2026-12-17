import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { MAX_BOX, srsKey } from "@/lib/exercises/srs";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Ergebnis einer Vokabel-Wiederholung speichern (eigene Karte und Lerntag). */
export async function POST(req: Request) {
  const b = (await req.json().catch(() => ({}))) as { word?: string; box?: number; due?: string; right?: number; wrong?: number; day?: string };
  const word = srsKey(String(b.word ?? ""));
  const box = Number(b.box);
  if (!word || word.length > 80 || !Number.isInteger(box) || box < 0 || box > MAX_BOX || !DAY.test(String(b.due)) || !DAY.test(String(b.day)))
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });

  const supabase = await createClient();
  const { error } = await supabase.from("vocab_cards").upsert({
    user_id: viewer.id,
    word,
    box,
    due: b.due,
    right_count: Math.max(0, Number(b.right) || 0),
    wrong_count: Math.max(0, Number(b.wrong) || 0),
    last_at: new Date().toISOString(),
  });
  if (error) return NextResponse.json({ error: "save_failed" }, { status: 500 });
  await supabase.from("study_days").upsert({ user_id: viewer.id, day: b.day }, { ignoreDuplicates: true });
  return NextResponse.json({ ok: true });
}
