import { getTranslations } from "next-intl/server";
import { Reveal } from "./Reveal";
import { pricing } from "@/config/pricing";
import { Link } from "@/i18n/navigation";

type Item = { title: string; text: string };
const MODULE_COLORS = ["bg-coral-soft", "bg-sky-soft", "bg-sun-soft", "bg-mint-soft"];

/** Die vier Zusatzmodule (Medizin, Technik, Recht, Goethe) mit Preis. Startseite und Lernplattform. */
export async function ModuleCards({ items, note, hrefs, openLabel }: { items: Item[]; note?: string; hrefs?: string[]; openLabel?: string }) {
  const t = await getTranslations("modules");
  return (
    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((m, i) => (
        <Reveal key={m.title} delay={i * 0.07}>
          <article className={`card flex h-full flex-col p-6 text-ink ${MODULE_COLORS[i]}`}>
            <span className="grid h-14 w-14 place-items-center rounded-2xl border border-ink/15 bg-paper" aria-hidden>
              <ModuleIcon kind={i} />
            </span>
            <h3 className="mt-4 font-display text-xl font-bold">{m.title}</h3>
            <p className="mt-2 flex-1 text-ink-soft">{m.text}</p>
            <p className="mt-5 font-display text-lg font-bold">{t("price", { price: i === 3 ? pricing.goetheMonthly : pricing.moduleMonthly })}</p>
            <p className="text-sm text-ink-soft">{t("total", { total: pricing.portalMonthly + (i === 3 ? pricing.goetheMonthly : pricing.moduleMonthly) })}</p>
            {note && <p className="mt-4 inline-block self-start rounded-full border border-ink/15 bg-paper px-3 py-0.5 text-xs font-bold">{note}</p>}
            {hrefs?.[i] && (
              <Link href={hrefs[i]} className="btn btn-primary mt-5 self-start">
                {openLabel} →
              </Link>
            )}
          </article>
        </Reveal>
      ))}
    </div>
  );
}

function ModuleIcon({ kind }: { kind: number }) {
  const maps = [
    ["..XX..", "..XX..", "XXXXXX", "XXXXXX", "..XX..", "..XX.."],
    [".X..X.", "XXXXXX", ".X..X.", ".X..X.", "XXXXXX", ".X..X."],
    ["..XX..", "XXXXXX", "X.XX.X", "X.XX.X", "..XX..", ".XXXX."],
    ["XXXXXX", "X....X", "X.XX.X", "X....X", "XXXXXX", "..XX.."],
  ];
  const colors = ["#ff5d3a", "#6c8cff", "#1e1b3a", "#2fc3a0"];
  return (
    <svg viewBox="0 0 6 6" width="28" height="28" shapeRendering="crispEdges">
      {maps[kind].flatMap((row, y) =>
        [...row].map((c, x) => (c === "X" ? <rect key={`${x}-${y}`} x={x} y={y} width={1} height={1} fill={colors[kind]} /> : null)),
      )}
    </svg>
  );
}
