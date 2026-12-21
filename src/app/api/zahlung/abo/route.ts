import { MODULES_FOR_SALE } from "@/config/site";
import { NextResponse } from "next/server";
import { getViewer } from "@/lib/auth";
import { MODULE_PRODUCTS } from "@/lib/pricing";
import { loadPricing } from "@/lib/pricing-server";
import { cents, customerFor, getStripe, siteUrl } from "@/lib/stripe";
import { quote, type ModuleProduct } from "@/lib/subscription";
import { createAdminClient } from "@/lib/supabase/admin";

export const dynamic = "force-dynamic";

const NAME: Record<string, string> = {
  portal: "Lernplattform / Plataforma (Monat/mes)",
  portalYear: "Lernplattform / Plataforma (Jahr/año)",
  med: "Modul Medizin / Medicina",
  tech: "Modul Technik / Ingeniería",
  jur: "Modul Recht / Derecho",
  goetheA1: "Goethe A1",
  goetheA2: "Goethe A2",
  goetheB1: "Goethe B1",
  goetheB2: "Goethe B2",
  goetheC1: "Goethe C1",
  goetheC2: "Goethe C2",
};

/** Plattform-Abo (Monat/Jahr) mit Zusatzmodulen über Stripe Checkout starten. Preise mit Monicas Rabatten. */
export async function POST(req: Request) {
  const stripe = getStripe();
  const db = createAdminClient();
  if (!stripe || !db) return NextResponse.json({ error: "not_configured" }, { status: 503 });
  const viewer = await getViewer();
  if (!viewer) return NextResponse.json({ error: "login_required" }, { status: 401 });
  const b = (await req.json().catch(() => ({}))) as { plan?: string; modules?: string[]; locale?: string };
  const plan = b.plan === "year" ? "year" : "month";
  // Module werden erst wieder verkauft, wenn genug Inhalt da ist (MODULES_FOR_SALE)
  const modules = [...new Set(MODULES_FOR_SALE ? (b.modules ?? []) : [])].filter((m): m is ModuleProduct => (MODULE_PRODUCTS as readonly string[]).includes(m));
  const loc = b.locale === "de" || b.locale === "en" ? b.locale : "es";

  const { count } = await db.from("subscriptions").select("id", { count: "exact", head: true }).eq("student_id", viewer.id).in("status", ["active", "trialing", "past_due"]);
  if (count) return NextResponse.json({ error: "has_subscription" }, { status: 409 });

  const q = quote(await loadPricing(viewer.id), plan, modules, viewer.id);
  const products = q.lines.map((l) => l.product).join(",");
  const metadata = { student_id: viewer.id, products };
  const customer = await customerFor(viewer.id, viewer.email, viewer.fullName);
  const session = await stripe.checkout.sessions.create({
    mode: "subscription",
    customer: customer ?? undefined,
    line_items: q.lines
      .filter((l) => l.final > 0)
      .map((l) => ({ quantity: 1, price_data: { currency: "usd", unit_amount: cents(l.final), recurring: { interval: plan }, product_data: { name: NAME[l.product] } } })),
    metadata,
    subscription_data: { metadata },
    locale: loc,
    success_url: `${siteUrl()}/${loc}/abo?bezahlt=1`,
    cancel_url: `${siteUrl()}/${loc}/abo`,
  });
  return NextResponse.json({ url: session.url });
}
