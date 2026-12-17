import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { loadInbox } from "@/lib/chat-server";
import { isSupabaseConfigured } from "@/lib/supabase/config";

export const dynamic = "force-dynamic";

/** Monicas Postfach (zum Aktualisieren ohne Neuladen). */
export async function GET() {
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const viewer = await getViewer();
  if (viewer?.role !== "admin") return NextResponse.json({ error: "forbidden" }, { status: 403 });
  return NextResponse.json({ inbox: await loadInbox() });
}
