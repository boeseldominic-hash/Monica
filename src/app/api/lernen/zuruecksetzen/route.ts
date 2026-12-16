import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

/** Löscht alle eigenen Antworten: Punkte, Statistik und Archiv beginnen wieder bei null. */
export async function POST() {
  const { access, viewer } = await checkAccess("portal");
  const db = createAdminClient();
  if (access !== "ok" || !viewer || !db) return NextResponse.json({ reset: false });
  const { error } = await db.from("attempts").delete().eq("user_id", viewer.id);
  return NextResponse.json({ reset: !error });
}
