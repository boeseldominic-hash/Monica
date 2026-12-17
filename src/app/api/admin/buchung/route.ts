import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const STATUS = { confirm: "confirmed", decline: "declined", cancel: "cancelled", done: "done", no_show: "no_show" } as const;

/** Monica: Buchung bestätigen, ablehnen, absagen, als erledigt oder bezahlt markieren. */
export async function POST(req: Request) {
  const { access } = await checkAccess("admin");
  const db = createAdminClient();
  if (access !== "ok" || !db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id, action } = (await req.json().catch(() => ({}))) as { id?: string; action?: keyof typeof STATUS | "paid" };
  if (!id || !action) return NextResponse.json({ error: "invalid" }, { status: 400 });
  if (action === "paid") {
    // Paketstunden: das ganze Paket gilt als bezahlt
    const { data: one } = await db.from("bookings").select("package_id").eq("id", id).single();
    if (one?.package_id) {
      await db.from("packages").update({ paid: true }).eq("id", one.package_id);
      const { error } = await db.from("bookings").update({ paid: true }).eq("package_id", one.package_id);
      return NextResponse.json({ ok: !error, package: one.package_id });
    }
    const { error } = await db.from("bookings").update({ paid: true }).eq("id", id);
    return NextResponse.json({ ok: !error });
  }
  const status = STATUS[action];
  if (!status) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { data: b } = await db.from("bookings").select("student_id, paid_with_credit, status, package_id, packages(valid_until)").eq("id", id).single();
  const { error } = await db.from("bookings").update({ status, ...(status === "cancelled" ? { cancelled_at: new Date().toISOString() } : {}) }).eq("id", id);
  // Abgelehnte oder von Monica abgesagte Stunden: Guthaben zurück
  if (!error && b && (b.paid_with_credit || b.package_id) && (status === "declined" || status === "cancelled") && (b.status === "requested" || b.status === "confirmed")) {
    const pkg = b.packages as unknown as { valid_until: string } | null;
    await db.from("lesson_credits").insert({ student_id: b.student_id, delta: 1, reason: "refund", booking_id: id, valid_until: pkg?.valid_until ?? null });
  }
  return NextResponse.json({ ok: !error });
}
