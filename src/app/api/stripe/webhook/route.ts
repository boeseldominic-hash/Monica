import { NextResponse, after } from "next/server";
import type Stripe from "stripe";
import { getStripe } from "@/lib/stripe";
import { MODULE_PRODUCTS } from "@/lib/pricing";
import { createAdminClient } from "@/lib/supabase/admin";
import { notifyPayment, notifyReferralReward } from "@/lib/notify";

export const dynamic = "force-dynamic";

/**
 * Stripe-Webhook (in Stripe eintragen: https://deutschconmonica.com/api/stripe/webhook).
 * Ereignisse: checkout.session.completed, customer.subscription.created/updated/deleted.
 */
export async function POST(req: Request) {
  const stripe = getStripe();
  const db = createAdminClient();
  const secret = process.env.STRIPE_WEBHOOK_SECRET;
  if (!stripe || !db || !secret) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(await req.text(), req.headers.get("stripe-signature") ?? "", secret);
  } catch {
    return NextResponse.json({ error: "bad_signature" }, { status: 400 });
  }

  if (event.type === "checkout.session.completed") {
    const s = event.data.object;
    const m = s.metadata ?? {};
    const amount = (s.amount_total ?? 0) / 100;
    // Karten-Fingerabdruck merken (Empfehlungsprogramm: kein Werben mit der eigenen Karte). Vor dem Markieren als bezahlt.
    if (m.student_id) await rememberCard(stripe, db, m.student_id, s);
    if (s.mode === "payment" && s.payment_status === "paid") {
      if (m.package_id) {
        const { data: p } = await db.from("packages").update({ paid: true }).eq("id", m.package_id).select("student_id, size, valid_until").single();
        await db.from("bookings").update({ paid: true }).eq("package_id", m.package_id);
        // Paket-Schüler nutzen die Lernplattform inklusive, solange das Paket gilt
        if (p) await extendPortal(db, p.student_id as string, p.valid_until as string);
        if (m.student_id) after(() => notifyPayment(m.student_id, `Paket (${p?.size ?? "?"} Stunden)`, amount));
      } else if (m.booking_id) {
        await db.from("bookings").update({ paid: true }).eq("id", m.booking_id);
        if (m.student_id) after(() => notifyPayment(m.student_id, "Stunde", amount));
      }
    }
    if (s.mode === "subscription" && s.subscription) {
      const sub = await stripe.subscriptions.retrieve(typeof s.subscription === "string" ? s.subscription : s.subscription.id);
      await syncSubscription(db, sub);
      if (m.student_id) after(() => notifyPayment(m.student_id, `Abo: ${m.products ?? ""}`, amount));
    }
    // Belohnung für den Werber (die Datenbank schreibt sie beim Bezahlen gut) → E-Mail
    if (m.student_id) after(() => notifyReferralReward(m.student_id));
  }

  if (event.type === "customer.subscription.created" || event.type === "customer.subscription.updated" || event.type === "customer.subscription.deleted") {
    await syncSubscription(db, event.data.object);
  }
  return NextResponse.json({ received: true });
}

type Db = NonNullable<ReturnType<typeof createAdminClient>>;

/** Fingerabdruck der bezahlenden Karte speichern (Stripe gibt pro Karte immer denselben). Fehler sind egal. */
async function rememberCard(stripe: Stripe, db: Db, student: string, s: Stripe.Checkout.Session) {
  try {
    let pm: Stripe.PaymentMethod | string | null | undefined = null;
    if (s.payment_intent) {
      const pi = await stripe.paymentIntents.retrieve(typeof s.payment_intent === "string" ? s.payment_intent : s.payment_intent.id, { expand: ["payment_method"] });
      pm = pi.payment_method;
    } else if (s.subscription) {
      const sub = await stripe.subscriptions.retrieve(typeof s.subscription === "string" ? s.subscription : s.subscription.id, { expand: ["default_payment_method"] });
      pm = sub.default_payment_method;
    }
    const fp = pm && typeof pm !== "string" ? pm.card?.fingerprint : null;
    if (fp) await db.from("card_fingerprints").upsert({ user_id: student, fingerprint: fp }, { ignoreDuplicates: true });
  } catch (e) {
    console.error("[Stripe] Kartenprüfung", e);
  }
}

/** Abo in die Datenbank übernehmen und Zugang (Plattform, Module) bis zum Ende der bezahlten Zeit setzen. */
async function syncSubscription(db: Db, sub: Stripe.Subscription) {
  const student = sub.metadata?.student_id;
  if (!student) return;
  const products = (sub.metadata?.products ?? "").split(",").filter(Boolean);
  const ends = sub.items.data.map((i) => i.current_period_end).filter(Boolean);
  const periodEnd = ends.length ? new Date(Math.max(...ends) * 1000).toISOString() : null;
  const amount = sub.items.data.reduce((s, i) => s + (i.price.unit_amount ?? 0) * (i.quantity ?? 1), 0) / 100;
  await db.from("subscriptions").upsert({
    id: sub.id,
    student_id: student,
    status: sub.status,
    products,
    amount_usd: amount,
    interval: sub.items.data[0]?.price.recurring?.interval ?? null,
    current_period_end: periodEnd,
    cancel_at_period_end: sub.cancel_at_period_end,
    updated_at: new Date().toISOString(),
  });
  if (!periodEnd || !["active", "trialing", "past_due"].includes(sub.status)) return;
  await extendPortal(db, student, periodEnd);
  const mods = products.filter((p) => (MODULE_PRODUCTS as readonly string[]).includes(p));
  if (mods.length) {
    const { data } = await db.from("profiles").select("module_access").eq("id", student).single();
    const access = { ...((data?.module_access as Record<string, string>) ?? {}) };
    for (const k of mods) if (!access[k] || access[k] < periodEnd) access[k] = periodEnd;
    await db.from("profiles").update({ module_access: access }).eq("id", student);
  }
}

/** Plattform-Zugang verlängern (nie verkürzen). */
async function extendPortal(db: Db, student: string, until: string) {
  const { data } = await db.from("profiles").select("portal_access_until").eq("id", student).single();
  const cur = data?.portal_access_until as string | null;
  if (!cur || Date.parse(cur) < Date.parse(until)) await db.from("profiles").update({ portal_access_until: until }).eq("id", student);
}
