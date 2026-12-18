import { NextResponse, after } from "next/server";
import { announceChange, notifyStatus } from "@/lib/notify";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const STATUS = { confirm: "confirmed", decline: "declined", cancel: "cancelled", done: "done", no_show: "no_show" } as const;

type Body = { id?: string; action?: keyof typeof STATUS | "paid" | "move" | "propose"; startsAt?: string; note?: string };

/**
 * Monica: Buchung bestätigen, ablehnen, absagen, verschieben, neue Zeit vorschlagen, als erledigt oder bezahlt markieren.
 * Absagen, Verschieben und Vorschlagen schicken dem Schüler automatisch eine Chat-Nachricht und eine E-Mail.
 */
export async function POST(req: Request) {
  const { access, viewer } = await checkAccess("admin");
  const db = createAdminClient();
  if (access !== "ok" || !db || !viewer) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id, action, startsAt, note: rawNote } = (await req.json().catch(() => ({}))) as Body;
  if (!id || !action) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const note = typeof rawNote === "string" && rawNote.trim() ? rawNote.trim().slice(0, 1500) : null;

  if (action === "move" || action === "propose") {
    const at = startsAt ? new Date(startsAt) : null;
    if (!at || Number.isNaN(at.getTime()) || at.getTime() < Date.now()) return NextResponse.json({ error: "time" }, { status: 400 });
    const { data: b } = await db.from("bookings").select("teacher, starts_at, minutes, status").eq("id", id).single();
    if (!b || (b.status !== "requested" && b.status !== "confirmed")) return NextResponse.json({ error: "not_active" }, { status: 409 });
    if (at.toISOString() === new Date(b.starts_at).toISOString()) return NextResponse.json({ error: "same" }, { status: 400 });
    // Keine Überschneidung mit anderen Stunden oder offenen Vorschlägen derselben Lehrperson
    const end = at.getTime() + b.minutes * 60000;
    const lo = new Date(at.getTime() - 3 * 3600_000).toISOString();
    const hi = new Date(end).toISOString();
    const { data: near } = await db.from("bookings").select("id, starts_at, proposed_starts_at, minutes").eq("teacher", b.teacher).in("status", ["requested", "confirmed"]).neq("id", id)
      .or(`and(starts_at.gte."${lo}",starts_at.lt."${hi}"),and(proposed_starts_at.gte."${lo}",proposed_starts_at.lt."${hi}")`);
    const hit = (s: string | null, m: number) => s !== null && Date.parse(s) < end && Date.parse(s) + m * 60000 > at.getTime();
    if ((near ?? []).some((x) => hit(x.starts_at, x.minutes) || hit(x.proposed_starts_at, x.minutes))) return NextResponse.json({ error: "taken" }, { status: 409 });
    const patch = action === "move" ? { starts_at: at.toISOString(), proposed_starts_at: null, reminder_sent_at: null } : { proposed_starts_at: at.toISOString() };
    const { error } = await db.from("bookings").update(patch).eq("id", id);
    if (error) return NextResponse.json({ error: error.code === "23P01" ? "taken" : "failed" }, { status: 409 });
    const message = await announceChange({ bookingId: id, type: action === "move" ? "moved" : "proposed", from: b.starts_at, to: at.toISOString(), note, senderId: viewer.id, credit: false });
    return NextResponse.json({ ok: true, message });
  }

  if (action === "paid") {
    // Paketstunden: das ganze Paket gilt als bezahlt
    const { data: one } = await db.from("bookings").select("package_id").eq("id", id).single();
    if (one?.package_id) {
      const { data: pk } = await db.from("packages").update({ paid: true }).eq("id", one.package_id).select("student_id, valid_until").single();
      // Paket-Schüler nutzen die Lernplattform inklusive, solange das Paket gilt (nie verkürzen)
      if (pk) {
        const { data: pr } = await db.from("profiles").select("portal_access_until").eq("id", pk.student_id).single();
        if (!pr?.portal_access_until || Date.parse(pr.portal_access_until) < Date.parse(pk.valid_until)) await db.from("profiles").update({ portal_access_until: pk.valid_until }).eq("id", pk.student_id);
      }
      const { error } = await db.from("bookings").update({ paid: true }).eq("package_id", one.package_id);
      return NextResponse.json({ ok: !error, package: one.package_id });
    }
    const { error } = await db.from("bookings").update({ paid: true }).eq("id", id);
    return NextResponse.json({ ok: !error });
  }
  const status = STATUS[action];
  if (!status) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { data: b } = await db.from("bookings").select("student_id, starts_at, paid_with_credit, status, package_id, packages(valid_until)").eq("id", id).single();
  const wasActive = b?.status === "requested" || b?.status === "confirmed";
  const { error } = await db.from("bookings").update({ status, proposed_starts_at: null, ...(status === "cancelled" ? { cancelled_at: new Date().toISOString() } : {}) }).eq("id", id);
  // Abgelehnte oder von Monica abgesagte Stunden: Guthaben zurück
  const credit = Boolean(!error && b && (b.paid_with_credit || b.package_id) && (status === "declined" || status === "cancelled") && wasActive);
  if (credit && b) {
    const pkg = b.packages as unknown as { valid_until: string } | null;
    await db.from("lesson_credits").insert({ student_id: b.student_id, delta: 1, reason: "refund", booking_id: id, valid_until: pkg?.valid_until ?? null });
  }
  // Absage durch Monica/Dominic: Nachricht im Chat (mit ihrem Text) und E-Mail an den Schüler
  if (!error && status === "cancelled" && wasActive && b) {
    const message = await announceChange({ bookingId: id, type: "cancelled", from: b.starts_at, note, senderId: viewer.id, credit });
    return NextResponse.json({ ok: true, message });
  }
  if (!error && (status === "confirmed" || status === "declined") && b?.status !== status) after(() => notifyStatus(id, status));
  return NextResponse.json({ ok: !error });
}
