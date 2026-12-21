/**
 * Preise und Rabatte für Stunden (läuft im Browser und auf dem Server).
 * Monica ändert Grundpreise und Rabatte unter /admin/preise; ohne Datenbank gelten die Werte aus config/pricing.ts.
 */
import { pricing } from "@/config/pricing";

/** Stunden (einmalig) */
export const LESSON_PRODUCTS = ["trial", "lesson", "pack5", "pack10", "native"] as const;
/** Abos pro Monat (portalYear pro Jahr); Module nur zusätzlich zum Plattform-Abo */
/** Goethe-Training: jede Stufe einzeln buchbar (Dominic 2026-12-21) */
export const GOETHE_PRODUCTS = ["goetheA1", "goetheA2", "goetheB1", "goetheB2", "goetheC1", "goetheC2"] as const;
export type GoetheProduct = (typeof GOETHE_PRODUCTS)[number];
/** "B1" → "goetheB1" */
export const goetheProduct = (level: string) => `goethe${level.toUpperCase()}` as GoetheProduct;
export const PLATFORM_PRODUCTS = ["portal", "portalYear", "med", "tech", "jur", ...GOETHE_PRODUCTS] as const;
export const PRODUCTS = [...LESSON_PRODUCTS, ...PLATFORM_PRODUCTS] as const;
export type Product = (typeof PRODUCTS)[number];
/** Buchbare Zusatzmodule: Medizin, Technik, Recht, Goethe A1–C2 */
export const MODULE_PRODUCTS = ["med", "tech", "jur", ...GOETHE_PRODUCTS] as const;

export const DEFAULT_PRICES: Record<Product, number> = {
  trial: pricing.trial,
  lesson: pricing.single,
  pack5: pricing.pack5,
  pack10: pricing.pack10,
  native: pricing.native,
  portal: pricing.portalMonthly,
  portalYear: pricing.portalYearly,
  med: pricing.moduleMonthly,
  tech: pricing.moduleMonthly,
  jur: pricing.moduleMonthly,
  goetheA1: pricing.goetheLevelMonthly,
  goetheA2: pricing.goetheLevelMonthly,
  goetheB1: pricing.goetheLevelMonthly,
  goetheB2: pricing.goetheLevelMonthly,
  goetheC1: pricing.goetheLevelMonthly,
  goetheC2: pricing.goetheLevelMonthly,
};

/** Rabatt in Prozent: für alle (studentId null) oder für einen Schüler, auf ausgewählte Angebote, optional befristet. */
export type Discount = {
  id: string;
  studentId: string | null;
  studentName?: string | null;
  percent: number;
  products: Product[];
  validUntil: string | null; // "2027-01-31", gilt bis einschließlich
  note: string | null;
};

export type PricingState = { prices: Record<Product, number>; discounts: Discount[] };

export const DEFAULT_PRICING: PricingState = { prices: DEFAULT_PRICES, discounts: [] };

const todayKey = () => new Date().toISOString().slice(0, 10);

export const isActive = (d: Discount, today = todayKey()) => !d.validUntil || d.validUntil >= today;

/** Höchster gültiger Rabatt für ein Angebot (für alle oder für diesen Schüler). */
export function bestDiscount(state: PricingState, product: Product, studentId: string | null, today = todayKey()): Discount | null {
  let best: Discount | null = null;
  for (const d of state.discounts) {
    if (!isActive(d, today) || !d.products.includes(product)) continue;
    if (d.studentId && d.studentId !== studentId) continue;
    if (!best || d.percent > best.percent) best = d;
  }
  return best;
}

export const round2 = (n: number) => Math.round(n * 100) / 100;

/** Endpreis eines Angebots für einen Schüler (oder für alle, wenn studentId null). */
export function priceFor(state: PricingState, product: Product, studentId: string | null = null, today?: string) {
  const base = state.prices[product] ?? DEFAULT_PRICES[product];
  const d = bestDiscount(state, product, studentId, today);
  const percent = d ? Math.min(100, Math.max(0, d.percent)) : 0;
  return { base, final: round2(base * (1 - percent / 100)), percent, personal: Boolean(d?.studentId) };
}

/** Zahl ohne unnötige Nachkommastellen ("22.5", "20"). */
export const fmtPrice = (n: number) => (Number.isInteger(n) ? String(n) : n.toFixed(2));

/** Vorschau: Preise und Rabatte nur in diesem Browser. */
export const PREVIEW_KEY = "dcm-pricing-v1";
export function loadPreviewPricing(fallback: PricingState = DEFAULT_PRICING): PricingState {
  try {
    const raw = JSON.parse(localStorage.getItem(PREVIEW_KEY) || "null") as PricingState | null;
    return raw ? { prices: { ...fallback.prices, ...raw.prices }, discounts: raw.discounts ?? [] } : fallback;
  } catch {
    return fallback;
  }
}
export const savePreviewPricing = (s: PricingState) => localStorage.setItem(PREVIEW_KEY, JSON.stringify(s));

/** Vorschau-Schüler-ID (der Besucher dieses Browsers). */
export const PREVIEW_STUDENT = "preview-student";
