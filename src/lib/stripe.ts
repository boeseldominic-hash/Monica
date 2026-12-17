import "server-only";
import Stripe from "stripe";
import { createAdminClient } from "@/lib/supabase/admin";

/** Stripe-Client, oder null ohne STRIPE_SECRET_KEY (Vorschau, Entwicklung). */
let client: Stripe | null | undefined;
export function getStripe(): Stripe | null {
  if (client === undefined) client = process.env.STRIPE_SECRET_KEY ? new Stripe(process.env.STRIPE_SECRET_KEY) : null;
  return client;
}

export const isStripeConfigured = Boolean(process.env.STRIPE_SECRET_KEY);

export const siteUrl = () => (process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000").replace(/\/$/, "");

/** Stripe-Kunde des Schülers holen oder anlegen (ID in profiles.stripe_customer_id). */
export async function customerFor(userId: string, email: string | null, name: string | null): Promise<string | null> {
  const stripe = getStripe();
  const db = createAdminClient();
  if (!stripe || !db) return null;
  const { data } = await db.from("profiles").select("stripe_customer_id").eq("id", userId).maybeSingle();
  if (data?.stripe_customer_id) return data.stripe_customer_id as string;
  const c = await stripe.customers.create({ email: email ?? undefined, name: name ?? undefined, metadata: { student_id: userId } });
  await db.from("profiles").update({ stripe_customer_id: c.id }).eq("id", userId);
  return c.id;
}

/** Beträge in Cent (Stripe rechnet in der kleinsten Einheit). */
export const cents = (usd: number) => Math.round(usd * 100);
