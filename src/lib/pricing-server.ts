import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { DEFAULT_PRICES, PRODUCTS, type Discount, type PricingState, type Product } from "./pricing";

type DRow = { id: string; student_id: string | null; percent: number; products: string[]; valid_until: string | null; note: string | null; profiles?: { full_name: string | null; email: string | null } | null };

const toDiscount = (r: DRow): Discount => ({
  id: r.id,
  studentId: r.student_id,
  studentName: r.profiles?.full_name || r.profiles?.email || null,
  percent: r.percent,
  products: r.products.filter((p): p is Product => (PRODUCTS as readonly string[]).includes(p)),
  validUntil: r.valid_until,
  note: r.note,
});

/**
 * Preise und Rabatte aus der Datenbank.
 * studentId: nur Rabatte für alle und für diesen Schüler; "all": alle Rabatte (für Monica).
 * Ohne Datenbank: Standardpreise, keine Rabatte.
 */
export async function loadPricing(studentId: string | null | "all" = null): Promise<PricingState> {
  const db = createAdminClient();
  if (!db) return { prices: { ...DEFAULT_PRICES }, discounts: [] };
  let q = db.from("discounts").select("id, student_id, percent, products, valid_until, note, profiles:student_id(full_name, email)").order("created_at", { ascending: false });
  if (studentId !== "all") q = studentId ? q.or(`student_id.is.null,student_id.eq.${studentId}`) : q.is("student_id", null);
  const [{ data: prices }, { data: discounts }] = await Promise.all([db.from("prices").select("product, price_usd"), q]);
  const p = { ...DEFAULT_PRICES };
  for (const r of prices ?? []) if ((PRODUCTS as readonly string[]).includes(r.product)) p[r.product as Product] = Number(r.price_usd);
  return { prices: p, discounts: ((discounts ?? []) as unknown as DRow[]).map(toDiscount) };
}
