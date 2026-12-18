import { NextResponse, after } from "next/server";
import { notifyBookingRequested } from "@/lib/notify";
import { saveTimezone } from "@/lib/profile-tz";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { createClient } from "@/lib/supabase/server";
import { KIND, type BookingKind } from "@/lib/booking/slots";

export const dynamic = "force-dynamic";

const ERRORS = ["login_required", "too_soon", "too_far", "trial_used", "unavailable", "taken"];

/** Termin anfragen. Die Prüfung (Zeiten, Überschneidung, Guthaben) macht die Datenbank. */
export async function POST(req: Request) {
  const body = (await req.json().catch(() => ({}))) as { art?: BookingKind; startsAt?: string; note?: string; tz?: string; ref?: string };
  if (!body.art || !(body.art in KIND) || !body.startsAt || Number.isNaN(Date.parse(body.startsAt)))
    return NextResponse.json({ error: "invalid" }, { status: 400 });
  // Ohne Datenbank speichert die Vorschau die Buchung nur im Browser.
  if (!isSupabaseConfigured) return NextResponse.json({ preview: true });
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) return NextResponse.json({ error: "login_required" }, { status: 401 });
  // Empfehlungscode vor der Probestunde einlösen, damit sie gratis wird
  const ref = body.ref?.trim().toUpperCase();
  if (body.art === "trial" && ref && /^[A-Z0-9]{4,12}$/.test(ref)) await supabase.rpc("claim_referral", { p_code: ref });
  const { data, error } = await supabase.rpc("request_booking", {
    p_kind: body.art, p_starts_at: body.startsAt, p_note: body.note?.slice(0, 500) || null,
  });
  if (error) {
    const code = ERRORS.find((e) => error.message.includes(e)) ?? "failed";
    return NextResponse.json({ error: code }, { status: 409 });
  }
  after(async () => {
    await saveTimezone(user.id, body.tz);
    await notifyBookingRequested([data as string]);
  });
  return NextResponse.json({ id: data });
}
