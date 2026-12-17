import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { getStripe, siteUrl } from "@/lib/stripe";

export const dynamic = "force-dynamic";

/** Stripe-Kundenportal: Abo ändern, Zahlungsmethode, Rechnungen, kündigen. */
export async function POST(req: Request) {
  const stripe = getStripe();
  const db = createAdminClient();
  if (!stripe || !db) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const { locale } = (await req.json().catch(() => ({}))) as { locale?: string };
  const loc = locale === "de" || locale === "en" ? locale : "es";
  const { data } = await db.from("profiles").select("stripe_customer_id").eq("id", viewer.id).maybeSingle();
  if (!data?.stripe_customer_id) return NextResponse.json({ error: "no_customer" }, { status: 404 });
  const session = await stripe.billingPortal.sessions.create({ customer: data.stripe_customer_id as string, locale: loc, return_url: `${siteUrl()}/${loc}/abo` });
  return NextResponse.json({ url: session.url });
}
