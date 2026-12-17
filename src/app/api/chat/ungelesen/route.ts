import { NextResponse } from "next/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

/** Zahl der ungelesenen Nachrichten für das Abzeichen in der Navigation. */
export async function GET() {
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true, count: 0 });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ count: 0 });
  const { data } = await supabase.rpc("chat_unread");
  return NextResponse.json({ count: Number(data ?? 0) });
}
