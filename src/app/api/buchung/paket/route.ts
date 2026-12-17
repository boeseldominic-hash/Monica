import { NextResponse, after } from "next/server";
import { notifyPackageRequested } from "@/lib/notify";
import { saveTimezone } from "@/lib/profile-tz";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";

export const dynamic = "force-dynamic";

const ERRORS = ["login_required", "too_soon", "too_far", "unavailable", "taken", "invalid"];

/** Paket (5 oder 10 Stunden) anfragen und die gewählten Termine auf einmal einplanen. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { size?: number; starts?: string[]; note?: string; tz?: string };
  const size = body.size;
  const starts = (body.starts ?? []).filter((s) => !Number.isNaN(Date.parse(s)));
  if ((size !== 5 && size !== 10) || starts.length < 1 || starts.length > size || starts.length !== (body.starts ?? []).length)
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const { data, error } = await supabase.rpc("request_package", { p_size: size, p_starts: starts, p_note: body.note?.slice(0, 500) || null });
  if (error) {
    const code = ERRORS.find((e) => error.message.includes(e)) ?? "failed";
    return NextResponse.json({ error: code }, { status: 409 });
  }
  after(async () => {
    await saveTimezone(user.id, body.tz);
    await notifyPackageRequested(data as string);
  });
  return NextResponse.json({ id: data });
}
