"use client";

import { useEffect, useState, type ReactNode } from "react";
import { useTranslations } from "next-intl";

const pad = (n: number) => String(n).padStart(2, "0");

/** Kalendertag JJJJ-MM-TT eines Zeitpunkts in einer Zeitzone. */
export const dayKey = (iso: string, tz: string) =>
  new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(iso));

/** Wochen eines Monats (Montag zuerst) als Tagesschlüssel, Lücken als null. */
function monthWeeks(y: number, m: number): (string | null)[][] {
  const lead = (new Date(Date.UTC(y, m, 1)).getUTCDay() + 6) % 7;
  const count = new Date(Date.UTC(y, m + 1, 0)).getUTCDate();
  const cells: (string | null)[] = [...Array(lead).fill(null), ...Array.from({ length: count }, (_, i) => `${y}-${pad(m + 1)}-${pad(i + 1)}`)];
  while (cells.length % 7) cells.push(null);
  return Array.from({ length: cells.length / 7 }, (_, w) => cells.slice(w * 7, w * 7 + 7));
}

/** Monatskalender mit Vor/Zurück; Inhalt der Tage kommt von außen. */
export function MonthGrid({
  locale,
  from,
  to,
  initial,
  selected,
  onSelect,
  isEnabled = () => true,
  renderDay,
  dayTitle,
  dayClass,
  legend,
  large = false,
}: {
  locale: string;
  /** erster und letzter Tag, zu dem man blättern kann (JJJJ-MM-TT) */
  from: string;
  to: string;
  initial: string;
  selected: string | null;
  onSelect: (day: string) => void;
  isEnabled?: (day: string) => boolean;
  renderDay?: (day: string) => ReactNode;
  dayTitle?: (day: string) => string | undefined;
  dayClass?: (day: string) => string;
  legend?: ReactNode;
  /** große Zellen mit Inhalt (Monicas Kalender) statt kleiner Datumsfelder */
  large?: boolean;
}) {
  const t = useTranslations("booking");
  const [month, setMonth] = useState({ y: Number(initial.slice(0, 4)), m: Number(initial.slice(5, 7)) - 1 });
  const key = `${month.y}-${pad(month.m + 1)}`;
  const shift = (n: number) => setMonth(({ y, m }) => ({ y: y + Math.floor((m + n) / 12), m: (((m + n) % 12) + 12) % 12 }));
  // erst im Browser setzen, sonst gilt die Zeitzone des Servers
  const [today, setToday] = useState("");
  useEffect(() => setToday(new Date().toLocaleDateString("en-CA")), []);
  const weekdays = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }));

  return (
    <div className="card min-w-0 bg-paper p-4 sm:p-5" data-calendar>
      <div className="flex items-center justify-between gap-2">
        <button type="button" data-month-prev onClick={() => shift(-1)} disabled={key <= from.slice(0, 7)} aria-label={t("cal.prev")} className="btn btn-light h-10 w-10 !p-0 text-lg disabled:opacity-30">
          ‹
        </button>
        <p className="font-display text-xl font-bold first-letter:uppercase" data-month={key}>
          {new Date(Date.UTC(month.y, month.m, 15)).toLocaleDateString(locale, { month: "long", year: "numeric", timeZone: "UTC" })}
        </p>
        <button type="button" data-month-next onClick={() => shift(1)} disabled={key >= to.slice(0, 7)} aria-label={t("cal.next")} className="btn btn-light h-10 w-10 !p-0 text-lg disabled:opacity-30">
          ›
        </button>
      </div>
      <div className="mt-4 grid grid-cols-7 gap-1 text-center text-xs font-bold uppercase text-ink-soft">
        {weekdays.map((w) => (
          <span key={w} className="truncate">{w}</span>
        ))}
      </div>
      <div className="mt-1 grid gap-1">
        {monthWeeks(month.y, month.m).map((week, i) => (
          <div key={i} className="grid grid-cols-7 gap-1">
            {week.map((d, j) => {
              if (!d) return <span key={j} />;
              const enabled = isEnabled(d);
              return (
                <button
                  key={d}
                  type="button"
                  data-cal-day={d}
                  disabled={!enabled}
                  onClick={() => onSelect(d)}
                  aria-pressed={selected === d}
                  title={dayTitle?.(d)}
                  className={`relative min-w-0 rounded-xl border-2 text-sm font-bold transition ${
                    large ? "flex min-h-16 flex-col items-stretch gap-0.5 p-1 text-left sm:min-h-24 sm:p-1.5" : "flex aspect-square flex-col items-center justify-center"
                  } ${selected === d ? "border-ink bg-sun" : enabled ? "border-ink/20 bg-cream hover:border-ink" : "border-transparent text-ink/25"} ${dayClass?.(d) ?? ""}`}
                >
                  <span className={d === today ? "underline decoration-2 underline-offset-4" : ""}>{Number(d.slice(8))}</span>
                  {renderDay?.(d)}
                </button>
              );
            })}
          </div>
        ))}
      </div>
      {legend && <p className="mt-4 flex flex-wrap gap-x-5 gap-y-1 text-xs text-ink-soft">{legend}</p>}
    </div>
  );
}
