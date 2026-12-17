import { NextResponse } from "next/server";
import { checkAccess } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { PRODUCTS, type Product } from "@/lib/pricing";

export const dynamic = "force-dynamic";

async function admin() {
  const { access } = await checkAccess("admin");
  const db = createAdminClient();
  return access === "ok" ? db : null;
}

const isProduct = (p: unknown): p is Product => typeof p === "string" && (PRODUCTS as readonly string[]).includes(p);

/**
 * Monica: Grundpreise speichern ({ prices }) oder einen Rabatt anlegen ({ discount }).
 */
export async function POST(req: Request) {
  const db = await admin();
  if (!db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const b = (await req.json().catch(() => ({}))) as {
    prices?: Record<string, number>;
    discount?: { studentId?: string | null; percent?: number; products?: string[]; validUntil?: string | null; note?: string | null };
  };
  if (b.prices) {
    const rows = Object.entries(b.prices)
      .filter(([k, v]) => isProduct(k) && typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 10000)
      .map(([product, v]) => ({ product, price_usd: Math.round(v * 100) / 100, updated_at: new Date().toISOString() }));
    if (!rows.length) return NextResponse.json({ error: "invalid" }, { status: 400 });
    const { error } = await db.from("prices").upsert(rows);
    return NextResponse.json(error ? { error: "failed" } : { ok: true }, { status: error ? 500 : 200 });
  }
  const d = b.discount;
  const percent = Math.round(Number(d?.percent));
  const products = (d?.products ?? []).filter(isProduct);
  const until = d?.validUntil && /^\d{4}-\d{2}-\d{2}$/.test(d.validUntil) ? d.validUntil : null;
  if (!d || !(percent >= 1 && percent <= 100) || !products.length) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { data, error } = await db
    .from("discounts")
    .insert({ student_id: d.studentId || null, percent, products, valid_until: until, note: d.note?.slice(0, 200) || null })
    .select("id")
    .single();
  return NextResponse.json(error ? { error: "failed" } : { id: data.id }, { status: error ? 500 : 200 });
}

/** Monica: Rabatt löschen. */
export async function DELETE(req: Request) {
  const db = await admin();
  if (!db) return NextResponse.json({ error: "forbidden" }, { status: 403 });
  const { id } = (await req.json().catch(() => ({}))) as { id?: string };
  if (!id) return NextResponse.json({ error: "invalid" }, { status: 400 });
  const { error } = await db.from("discounts").delete().eq("id", id);
  return NextResponse.json({ ok: !error });
}
