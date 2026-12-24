import { getTranslations } from "next-intl/server";
import type { Insights } from "@/lib/insights";

const pct = (x: number | null) => (x === null ? "–" : `${Math.round(x * 100)} %`);

/** Senkrechte Balken mit Wert darüber; eine Reihe, daher keine Legende. */
function Columns({ items, unit = "", label }: { items: { label: string; value: number }[]; unit?: string; label: string }) {
  const max = Math.max(1, ...items.map((i) => i.value));
  return (
    <figure aria-label={label}>
      <div className="flex h-48 items-end gap-2 border-b-2 border-ink/30 sm:gap-3">
        {items.map((i) => (
          <div key={i.label} className="group flex h-full min-w-0 flex-1 flex-col items-center justify-end" title={`${i.label}: ${i.value}${unit}`}>
            <span className="mb-1 text-xs font-bold tabular-nums text-ink sm:text-sm">{i.value ? `${i.value}${unit}` : ""}</span>
            <div
              className="w-full max-w-14 rounded-t-[4px] bg-sky transition-[filter] group-hover:brightness-90"
              style={{ height: `${(i.value / max) * 100}%`, minHeight: i.value ? 2 : 0 }}
            />
          </div>
        ))}
      </div>
      <div className="mt-2 flex gap-2 sm:gap-3">
        {items.map((i) => (
          <span key={i.label} className="min-w-0 flex-1 truncate text-center text-xs text-ink-soft">
            {i.label}
          </span>
        ))}
      </div>
      {/* Tabellenansicht für Screenreader */}
      <table className="sr-only">
        <caption>{label}</caption>
        <tbody>
          {items.map((i) => (
            <tr key={i.label}>
              <th scope="row">{i.label}</th>
              <td>{`${i.value}${unit}`}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </figure>
  );
}

function Tile({ label, value, sub, tone }: { label: string; value: string; sub?: string; tone: string }) {
  return (
    <div className={`card p-5 ${tone}`} data-insight-tile>
      <p className="text-xs font-bold uppercase tracking-widest text-ink-soft">{label}</p>
      <p className="mt-1 font-display text-3xl font-bold tabular-nums">{value}</p>
      {sub && <p className="mt-1 text-sm text-ink-soft">{sub}</p>}
    </div>
  );
}

export async function InsightsBoard({ data, locale }: { data: Insights; locale: string }) {
  const t = await getTranslations("insights");
  const tb = await getTranslations("booking");
  const monthName = (m: string) => new Date(`${m}-15T12:00:00Z`).toLocaleDateString(locale, { month: "short", timeZone: "UTC" });
  const thisMonth = data.revenue.at(-1)?.usd ?? 0;
  const lastMonth = data.revenue.at(-2)?.usd ?? 0;
  const dayNames = Array.from({ length: 7 }, (_, i) => new Date(Date.UTC(2024, 0, 1 + i)).toLocaleDateString(locale, { weekday: "short", timeZone: "UTC" }));
  const kinds = (["trial", "lesson", "native"] as const).map((k) => ({ label: tb(`kinds.${k}.name`), value: data.byKind[k] }));
  const maxTrack = Math.max(1, ...data.tracks.map((x) => x.answered));

  return (
    <div className="grid gap-10" data-insights>
      {data.demo && <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">{t("demo")}</p>}

      <div className="grid grid-cols-2 gap-4 md:grid-cols-4">
        <Tile tone="bg-sun-soft" label={t("tiles.month")} value={`${thisMonth} USD`} sub={t("tiles.lastMonth", { usd: lastMonth })} />
        <Tile tone="bg-mint-soft" label={t("tiles.mrr")} value={`${data.subs.mrr} USD`} sub={t("tiles.mrrSub", { n: data.subs.portal })} />
        <Tile tone="bg-sky-soft" label={t("tiles.students")} value={String(data.students.total)} sub={t("tiles.new30", { n: data.students.new30 })} />
        <Tile tone="bg-coral-soft" label={t("tiles.learners")} value={String(data.learners7)} sub={t("tiles.learnersSub")} />
      </div>

      <section className="card bg-paper p-6">
        <h2 className="font-display text-2xl font-bold">{t("revenue.title")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("revenue.note")}</p>
        <div className="mt-6">
          <Columns label={t("revenue.title")} unit=" $" items={data.revenue.map((r) => ({ label: monthName(r.month), value: r.usd }))} />
        </div>
        {data.unpaid > 0 && <p className="mt-4 text-sm font-semibold">{t("revenue.unpaid", { usd: data.unpaid })}</p>}
      </section>

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <section className="card bg-paper p-6">
          <h2 className="font-display text-2xl font-bold">{t("lessons.title")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("lessons.note")}</p>
          <dl className="mt-5 grid grid-cols-3 gap-3 text-center">
            {kinds.map((k) => (
              <div key={k.label} className="rounded-2xl bg-cream p-3">
                <dd className="font-display text-3xl font-bold tabular-nums">{k.value}</dd>
                <dt className="mt-1 text-xs text-ink-soft">{k.label}</dt>
              </div>
            ))}
          </dl>
          <ul className="mt-5 grid gap-2 text-sm">
            <li className="flex justify-between gap-3 border-b border-ink/10 pb-2">
              <span>{t("lessons.conversion")}</span>
              <span className="font-bold tabular-nums">
                {data.trials.converted} / {data.trials.total} ({pct(data.trials.total ? data.trials.converted / data.trials.total : null)})
              </span>
            </li>
            <li className="flex justify-between gap-3">
              <span>{t("lessons.cancelRate")}</span>
              <span className="font-bold tabular-nums">{pct(data.cancelRate)}</span>
            </li>
          </ul>
        </section>

        <section className="card bg-paper p-6">
          <h2 className="font-display text-2xl font-bold">{t("weekdays.title")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("weekdays.note")}</p>
          <div className="mt-6">
            <Columns label={t("weekdays.title")} items={data.weekdays.map((v, i) => ({ label: dayNames[i], value: v }))} />
          </div>
        </section>
      </div>

      <div className="grid gap-6 lg:grid-cols-2 [&>*]:min-w-0">
        <section className="card bg-paper p-6">
          <h2 className="font-display text-2xl font-bold">{t("learning.title")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("learning.summary", { n: data.answered30, pct: pct(data.accuracy30) })}</p>
          {data.tracks.length ? (
            <ul className="mt-5 grid gap-3" aria-label={t("learning.title")}>
              {data.tracks.map((x) => (
                <li key={x.track} className="grid grid-cols-[3.5rem_1fr_auto] items-center gap-3 text-sm" title={`${x.track}: ${x.answered} · ${pct(x.accuracy)}`}>
                  <span className="font-bold">{x.track}</span>
                  <span className="h-3 rounded-r-[4px] bg-mint" style={{ width: `${(x.answered / maxTrack) * 100}%`, minWidth: 2 }} />
                  <span className="tabular-nums text-ink-soft">
                    {x.answered} · {pct(x.accuracy)} {t("learning.correct")}
                  </span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-ink-soft">{t("learning.empty")}</p>
          )}
        </section>

        <section className="card bg-paper p-6">
          <h2 className="font-display text-2xl font-bold">{t("top.title")}</h2>
          <p className="mt-1 text-sm text-ink-soft">{t("top.note")}</p>
          {data.top.length ? (
            <ol className="mt-5 grid gap-2">
              {data.top.map((u, i) => (
                <li key={u.name + i} className="flex items-center gap-3 rounded-2xl bg-cream px-4 py-2">
                  <span className="font-display text-xl font-bold">{i + 1}</span>
                  <span className="flex min-w-0 flex-1 flex-col sm:flex-row sm:items-center sm:gap-3">
                    <span className="truncate font-semibold sm:flex-1">{u.name}</span>
                    <span className="text-xs tabular-nums text-ink-soft sm:text-sm">{t("top.points", { points: u.points, n: u.answered })}</span>
                  </span>
                </li>
              ))}
            </ol>
          ) : (
            <p className="mt-4 text-ink-soft">{t("learning.empty")}</p>
          )}
        </section>
      </div>

      <section className="card bg-sun-soft p-6">
        <h2 className="font-display text-2xl font-bold">{t("subs.title")}</h2>
        <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-5">
          {(["portal", "goethe", "med", "tech", "jur"] as const).map((k) => (
            <div key={k} className="rounded-2xl bg-paper p-3 text-center">
              <p className="font-display text-2xl font-bold tabular-nums">{data.subs[k]}</p>
              <p className="text-xs text-ink-soft">{t(`subs.${k}`)}</p>
            </div>
          ))}
        </div>
        <p className="mt-4 text-sm text-ink-soft">{t("subs.note")}</p>
      </section>
    </div>
  );
}
