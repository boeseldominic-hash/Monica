import { getTranslations } from "next-intl/server";
import { Reveal } from "./Reveal";
import { pricing } from "@/config/pricing";
import { Link } from "@/i18n/navigation";

type Item = { title: string; text: string };
const MODULE_COLORS = ["tile-salmon", "tile-peri", "tile-teal", "tile-sun"];

/** Die vier Zusatzmodule (Medizin, Technik, Recht, Goethe) mit Preis. Startseite und Lernplattform. */
export async function ModuleCards({ items, note, hrefs, openLabel }: { items: Item[]; note?: string; hrefs?: string[]; openLabel?: string }) {
  const t = await getTranslations("modules");
  return (
    <div className="mt-12 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
      {items.map((m, i) => (
        <Reveal key={m.title} delay={i * 0.07}>
          <article className={`tile flex h-full flex-col p-6 ${MODULE_COLORS[i]}`}>
            <span className="grid h-14 w-14 place-items-center rounded-2xl bg-white/30" aria-hidden>
              <ModuleIcon kind={i} />
            </span>
            <h3 className="mt-4 font-display text-xl font-semibold">{m.title}</h3>
            <p className="mt-2 flex-1 opacity-90">{m.text}</p>
            <p className="mt-5 font-display text-lg font-bold">{t("price", { price: i === 3 ? pricing.goetheMonthly : pricing.moduleMonthly })}</p>
            <p className="text-sm opacity-80">{t("total", { total: pricing.portalMonthly + (i === 3 ? pricing.goetheMonthly : pricing.moduleMonthly) })}</p>
            {note && <p className="mt-4 inline-block self-start rounded-full bg-white/30 px-3 py-1 text-xs font-bold">{note}</p>}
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
  const c = kind === 3 ? "#1c1b3a" : "#ffffff";
  return (
    <svg viewBox="0 0 32 32" width="30" height="30" fill={c} aria-hidden>
      {kind === 0 && <path d="M12 4h8v8h8v8h-8v8h-8v-8H4v-8h8z" />}
      {kind === 1 && (
        <>
          <circle cx="16" cy="16" r="9" fill="none" stroke={c} strokeWidth="5" strokeDasharray="5 3.4" />
          <circle cx="16" cy="16" r="4" />
        </>
      )}
      {kind === 2 && <path d="M15 4h2v4h9l-4 9a4 4 0 0 1-8 0l3.2-7H17v16h6v2H9v-2h6V10h-2.2L16 17a4 4 0 0 1-8 0l-4-9h11z" />}
      {kind === 3 && <path d="M16 3l3.6 7.6 8.4 1-6.2 5.8 1.6 8.3L16 21.6 8.6 25.7l1.6-8.3L4 11.6l8.4-1z" />}
    </svg>
  );
}
