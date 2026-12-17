import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { cents, customerFor, getStripe, siteUrl } from "@/lib/stripe";

export const dynamic = "force-dynamic";

const NAME: Record<string, string> = { trial: "Probestunde / Clase de prueba (30 min)", lesson: "Stunde mit Monica / Clase con Monica (60 min)", native: "Sprechpraxis mit Dominic (60 min)" };

/**
 * Bezahlung einer bestätigten Stunde oder eines Pakets über Stripe Checkout.
 * Der Preis kommt aus der Datenbank (mit Rabatt zum Zeitpunkt der Anfrage), nie aus dem Browser.
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  const db = createAdminClient();
  if (!stripe || !db) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const { bookingId, packageId, locale } = (await req.json().catch(() => ({}))) as { bookingId?: string; packageId?: string; locale?: string };
  const loc = locale === "de" || locale === "en" ? locale : "es";

  let amount = 0, name = "", metadata: Record<string, string> = { student_id: viewer.id };
  if (packageId) {
    const { data: p } = await db.from("packages").select("id, student_id, size, price_usd, paid").eq("id", packageId).maybeSingle();
    if (!p || p.student_id !== viewer.id) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (p.paid) return NextResponse.json({ error: "already_paid" }, { status: 409 });
    // Erst zahlen, wenn Monica mindestens eine Stunde des Pakets bestätigt hat
    const { count } = await db.from("bookings").select("id", { count: "exact", head: true }).eq("package_id", p.id).eq("status", "confirmed");
    if (!count) return NextResponse.json({ error: "not_confirmed" }, { status: 409 });
    amount = Number(p.price_usd);
    name = `${p.size}er-Paket / Paquete de ${p.size} clases (Monica)`;
    metadata = { ...metadata, package_id: p.id as string };
  } else if (bookingId) {
    const { data: b } = await db.from("bookings").select("id, student_id, kind, status, price_usd, paid, paid_with_credit, package_id").eq("id", bookingId).maybeSingle();
    if (!b || b.student_id !== viewer.id) return NextResponse.json({ error: "not_found" }, { status: 404 });
    if (b.paid || b.paid_with_credit) return NextResponse.json({ error: "already_paid" }, { status: 409 });
    if (b.package_id) return NextResponse.json({ error: "use_package" }, { status: 409 });
    if (b.status !== "confirmed") return NextResponse.json({ error: "not_confirmed" }, { status: 409 });
    amount = Number(b.price_usd);
    name = NAME[b.kind as string] ?? "Deutsch con Monica";
    metadata = { ...metadata, booking_id: b.id as string };
  } else return NextResponse.json({ error: "invalid" }, { status: 400 });

  if (amount <= 0) {
    // 100 % Rabatt: ohne Zahlung als bezahlt markieren
    if (metadata.package_id) {
      await db.from("packages").update({ paid: true }).eq("id", metadata.package_id);
      await db.from("bookings").update({ paid: true }).eq("package_id", metadata.package_id);
    } else await db.from("bookings").update({ paid: true }).eq("id", metadata.booking_id);
    return NextResponse.json({ url: `${siteUrl()}/${loc}/schueler?bezahlt=1` });
  }

  const customer = await customerFor(viewer.id, viewer.email, viewer.fullName);
  const session = await stripe.checkout.sessions.create({
    mode: "payment",
    customer: customer ?? undefined,
    line_items: [{ quantity: 1, price_data: { currency: "usd", unit_amount: cents(amount), product_data: { name } } }],
    metadata,
    payment_intent_data: { metadata },
    locale: loc,
    success_url: `${siteUrl()}/${loc}/schueler?bezahlt=1`,
    cancel_url: `${siteUrl()}/${loc}/schueler`,
  });
  const col = metadata.package_id ? db.from("packages").update({ stripe_session_id: session.id }).eq("id", metadata.package_id) : db.from("bookings").update({ stripe_session_id: session.id }).eq("id", metadata.booking_id);
  await col;
  return NextResponse.json({ url: session.url });
}
