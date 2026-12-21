import { GOETHE_PRODUCTS } from "./pricing";

/** Freischaltbare Bereiche: Plattform, Fachmodule und Goethe pro Stufe. */
export const GRANT_ITEMS = ["portal", "med", "tech", "jur", ...GOETHE_PRODUCTS] as const;
export type GrantItem = (typeof GRANT_ITEMS)[number];
export const GRANT_MONTHS = [1, 3, 6, 12] as const;

export type AccessRow = {
  id: string;
  name: string;
  email: string | null;
  /** Ablaufdatum je Bereich (ISO), nur wenn gesetzt. */
  until: Partial<Record<GrantItem, string>>;
};

/** Neues Ende: ab dem heutigen Tag oder, falls noch gültig, ab dem bisherigen Ende verlängert. */
export function extendUntil(current: string | null | undefined, months: number, now = new Date()): string {
  const base = current && new Date(current) > now ? new Date(current) : new Date(now);
  const d = new Date(base);
  d.setMonth(d.getMonth() + months);
  return d.toISOString();
}
