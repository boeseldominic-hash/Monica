import { MODULE_PRODUCTS, priceFor, round2, type PricingState, type Product } from "./pricing";

export type Plan = "month" | "year";
export type ModuleProduct = (typeof MODULE_PRODUCTS)[number];

/**
 * Abo-Zusammenstellung: Plattform (Monat oder Jahr) + Zusatzmodule.
 * Stripe erlaubt in einem Abo nur einen Rhythmus: beim Jahresabo kosten Module 12 Monatspreise.
 */
export function quote(state: PricingState, plan: Plan, modules: ModuleProduct[], studentId: string | null = null) {
  const base = priceFor(state, plan === "year" ? "portalYear" : "portal", studentId);
  const lines: { product: Product; base: number; final: number; percent: number }[] = [{ product: plan === "year" ? "portalYear" : "portal", ...base }];
  for (const m of modules) {
    const x = priceFor(state, m, studentId);
    const k = plan === "year" ? 12 : 1;
    lines.push({ product: m, base: round2(x.base * k), final: round2(x.final * k), percent: x.percent });
  }
  return { lines, total: round2(lines.reduce((s, l) => s + l.final, 0)), totalBase: round2(lines.reduce((s, l) => s + l.base, 0)) };
}
