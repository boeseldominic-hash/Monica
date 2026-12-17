import { fmtPrice, type priceFor } from "@/lib/pricing";

export type Tags = { was: string; off: string; per: string };
export type Priced = ReturnType<typeof priceFor>;
export const fill = (tpl: string, v: Record<string, string | number>) => tpl.replace(/\{(\w+)\}/g, (_, k) => String(v[k] ?? ""));

/** Alter Preis durchgestrichen + Rabatt-Plakette; immer im HTML (versteckt), damit die Vorschau sie einblenden kann. */
export function Discounted({ p, tags, light = false }: { p: Priced; tags: Tags; light?: boolean }) {
  return (
    <p className={`mt-1 flex items-center gap-2 text-sm font-bold ${p.percent > 0 ? "" : "hidden"}`} data-pc-disc>
      <s className={light ? "opacity-80" : "opacity-70"} data-pc-was>{fill(tags.was, { price: fmtPrice(p.base) })}</s>
      <span className="rounded-full bg-sun px-2 py-0.5 text-xs text-ink" data-pc-off>{fill(tags.off, { percent: p.percent })}</span>
    </p>
  );
}
