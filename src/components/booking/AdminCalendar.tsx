"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { zonedToUtc, type Teacher } from "@/lib/booking/slots";
import { MonthGrid, dayKey } from "./MonthGrid";
import { upcomingHolidays } from "@/lib/booking/holidays";
import { fmtTime, loadPreview, loadPreviewTimeOff, savePreviewTimeOff, type TimeOff, type UiBooking } from "./store";

const TZ = "America/Mexico_City";
const CHIP: Record<string, string> = { requested: "bg-sun", confirmed: "bg-mint", done: "bg-sky-soft", no_show: "bg-coral-soft" };
const shown = (b: UiBooking) => b.status !== "declined" && b.status !== "cancelled";
const addDays = (day: string, n: number) => {
  const d = new Date(`${day}T12:00:00Z`);
  d.setUTCDate(d.getUTCDate() + n);
  return d.toISOString().slice(0, 10);
};
const midnight = (iso: string) => new Intl.DateTimeFormat("en-GB", { timeZone: TZ, hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(new Date(iso)) === "00:00";
const minutesOf = (hhmm: string) => Number(hhmm.slice(0, 2)) * 60 + Number(hhmm.slice(3, 5));

/** Monicas Kalender: alle Stunden im Monat, Auszeiten eintragen und löschen. */
export function AdminCalendar({ locale, preview, initial, timeOff: initialOff }: { locale: string; preview: boolean; initial: UiBooking[]; timeOff: TimeOff[] }) {
  const t = useTranslations("booking");
  const [list, setList] = useState(initial);
  const [off, setOff] = useState(initialOff);
  const [teacher, setTeacher] = useState<Teacher>("monica");
  const today = dayKey(new Date().toISOString(), TZ);
  const [day, setDay] = useState<string>(today);
  const [form, setForm] = useState({ from: today, to: today, whole: true, start: "09:00", end: "13:00", note: "" });
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!preview) return;
    setList(loadPreview());
    setOff(loadPreviewTimeOff());
  }, [preview]);

  useEffect(() => setForm((f) => ({ ...f, from: day, to: day })), [day]);

  const mine = useMemo(() => list.filter((b) => b.teacher === teacher && shown(b)).sort((a, b) => a.startsAt.localeCompare(b.startsAt)), [list, teacher]);
  const myOff = useMemo(() => off.filter((o) => o.teacher === teacher), [off, teacher]);
  const byDay = useMemo(() => {
    const m = new Map<string, UiBooking[]>();
    for (const b of mine) m.set(dayKey(b.startsAt, TZ), [...(m.get(dayKey(b.startsAt, TZ)) ?? []), b]);
    return m;
  }, [mine]);
  // Auszeiten, die einen Tag (ganz oder teilweise) betreffen
  const offOn = (d: string) => {
    const a = zonedToUtc(d, 0, TZ).getTime(), z = zonedToUtc(addDays(d, 1), 0, TZ).getTime();
    return myOff.filter((o) => Date.parse(o.startsAt) < z && Date.parse(o.endsAt) > a);
  };
  const wholeDayOff = (d: string) => {
    const a = zonedToUtc(d, 0, TZ).getTime(), z = zonedToUtc(addDays(d, 1), 0, TZ).getTime();
    return myOff.some((o) => Date.parse(o.startsAt) <= a && Date.parse(o.endsAt) >= z);
  };

  /** Auszeiten speichern (Vorschau: im Browser, sonst über die API) */
  async function saveOffs(entries: TimeOff[]): Promise<TimeOff[] | null> {
    if (preview) {
      const next = [...loadPreviewTimeOff(), ...entries];
      savePreviewTimeOff(next);
      setOff(next);
      return entries;
    }
    const saved: TimeOff[] = [];
    for (const entry of entries) {
      const res = await fetch("/api/admin/auszeit", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(entry) });
      const data = (await res.json().catch(() => ({}))) as { id?: string };
      if (!data.id) return null;
      saved.push({ ...entry, id: data.id });
    }
    setOff((o) => [...o, ...saved]);
    return saved;
  }

  const holidays = upcomingHolidays(today);
  const holidayOn = (d: string) => holidays.find((h) => h.day === d);
  async function takeHolidays(list: typeof holidays) {
    const todo = list.filter((h) => !wholeDayOff(h.day));
    if (!todo.length) return;
    const ok = await saveOffs(
      todo.map((h, i) => ({
        id: `o-${Date.now()}-${i}`, teacher, note: t(`holidays.${h.key}`),
        startsAt: zonedToUtc(h.day, 0, TZ).toISOString(), endsAt: zonedToUtc(addDays(h.day, 1), 0, TZ).toISOString(),
      })),
    );
    setMsg(ok ? t("cal.holidaysSaved", { n: todo.length }) : t("errors.failed"));
  }

  async function addOff() {
    setMsg(null);
    const to = form.to < form.from ? form.from : form.to;
    const startsAt = zonedToUtc(form.from, form.whole ? 0 : minutesOf(form.start), TZ).toISOString();
    const endsAt = form.whole ? zonedToUtc(addDays(to, 1), 0, TZ).toISOString() : zonedToUtc(to, minutesOf(form.end), TZ).toISOString();
    if (Date.parse(endsAt) <= Date.parse(startsAt)) return setMsg(t("cal.offInvalid"));
    const entry: TimeOff = { id: `o-${Date.now()}`, teacher, startsAt, endsAt, note: form.note || null };
    if (!(await saveOffs([entry]))) return setMsg(t("errors.failed"));
    // Hinweis, wenn in der Auszeit schon Stunden liegen
    const clash = mine.filter((b) => b.status !== "done" && Date.parse(b.startsAt) < Date.parse(endsAt) && Date.parse(b.startsAt) + b.minutes * 60000 > Date.parse(startsAt));
    setMsg(clash.length ? t("cal.offClash", { n: clash.length }) : t("cal.offSaved"));
    setForm((f) => ({ ...f, note: "" }));
  }

  async function removeOff(id: string) {
    if (preview) {
      const next = loadPreviewTimeOff().filter((o) => o.id !== id);
      savePreviewTimeOff(next);
      setOff(next);
    } else {
      const res = await fetch("/api/admin/auszeit", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
      if (!res.ok) return setMsg(t("errors.failed"));
      setOff((o) => o.filter((x) => x.id !== id));
    }
    setMsg(t("cal.offRemoved"));
  }

  const dayBookings = byDay.get(day) ?? [];
  const dayOff = offOn(day);
  const fmtRange = (o: TimeOff) => {
    const a = dayKey(o.startsAt, TZ), z = dayKey(new Date(Date.parse(o.endsAt) - 1).toISOString(), TZ);
    const d = (x: string) => new Date(`${x}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" });
    const whole = midnight(o.startsAt) && midnight(o.endsAt);
    if (whole) return a === z ? `${d(a)} · ${t("cal.wholeDay")}` : `${d(a)} – ${d(z)}`;
    return `${d(a)} ${fmtTime(o.startsAt, locale, TZ)} – ${a === z ? "" : d(z) + " "}${fmtTime(o.endsAt, locale, TZ)}`;
  };
  const input = "rounded-xl border border-ink/10 bg-cream px-3 py-2 font-normal outline-none focus:bg-paper focus:ring-4 focus:ring-sun";

  return (
    <div className="grid gap-6" data-admin-calendar>
      {preview && <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">{t("admin.preview")}</p>}
      <div className="flex flex-wrap items-center gap-2">
        {(["monica", "dominic"] as Teacher[]).map((x) => (
          <button key={x} type="button" data-teacher={x} onClick={() => setTeacher(x)} aria-pressed={teacher === x} className={`btn !py-1.5 text-sm ${teacher === x ? "btn-primary" : "btn-light"}`}>
            {t(x === "monica" ? "admin.teacherMonica" : "admin.teacherDominic")}
          </button>
        ))}
        <span className="ml-auto text-sm text-ink-soft">{t("cal.mexicoTime")}</span>
      </div>

      <div className="grid items-start gap-6 xl:grid-cols-[minmax(0,1.6fr)_minmax(0,1fr)]">
        <MonthGrid
          large
          locale={locale}
          from={addDays(today, -62)}
          to={addDays(today, 200)}
          initial={today}
          selected={day}
          onSelect={setDay}
          dayClass={(d) => (wholeDayOff(d) ? "!bg-[repeating-linear-gradient(135deg,var(--color-coral-soft)_0_6px,transparent_6px_12px)]" : "")}
          dayTitle={(d) => {
            const n = byDay.get(d)?.length ?? 0;
            return n ? t("cal.lessons", { n }) : undefined;
          }}
          renderDay={(d) => {
            const items = byDay.get(d) ?? [];
            const partOff = !wholeDayOff(d) && offOn(d).length > 0;
            return (
              <span className="grid min-w-0 gap-0.5">
                {holidayOn(d) && <span className="hidden truncate text-[10px] font-semibold text-coral sm:block">{t(`holidays.${holidayOn(d)!.key}`)}</span>}
                {wholeDayOff(d) && <span className="truncate rounded bg-coral px-1 text-[10px] font-bold text-white">{t("cal.off")}</span>}
                {partOff && <span className="truncate rounded bg-coral-soft px-1 text-[10px] font-bold">{t("cal.partOff")}</span>}
                {items.slice(0, 3).map((b) => (
                  <span key={b.id} className={`hidden truncate rounded px-1 text-[10px] font-semibold sm:block ${CHIP[b.status] ?? "bg-cream"}`}>
                    {fmtTime(b.startsAt, locale, TZ)} {(b.studentName || b.studentEmail?.split("@")[0] || "").split(" ")[0]}
                  </span>
                ))}
                {items.length > 0 && (
                  <span className={`text-[10px] font-bold text-ink-soft ${items.length > 3 ? "" : "sm:hidden"}`}>
                    {items.length > 3 ? `+${items.length - 3}` : `${items.length} ●`}
                  </span>
                )}
              </span>
            );
          }}
          legend={
            <>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded bg-sun" />{t("status.requested")}</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded bg-mint" />{t("status.confirmed")}</span>
              <span className="inline-flex items-center gap-1.5"><span className="h-2 w-3 rounded bg-coral" />{t("cal.off")}</span>
            </>
          }
        />

        <div className="grid content-start gap-6">
          <section className="card bg-paper p-5" data-day-panel>
            <h2 className="font-display text-xl font-bold">{new Date(`${day}T12:00:00Z`).toLocaleDateString(locale, { weekday: "long", day: "numeric", month: "long", timeZone: "UTC" })}</h2>
            {dayBookings.length === 0 && dayOff.length === 0 && <p className="mt-2 text-sm text-ink-soft">{t("cal.emptyDay")}</p>}
            <ul className="mt-3 grid gap-2">
              {dayOff.map((o) => (
                <li key={o.id} className="flex items-center gap-2 rounded-xl bg-coral-soft px-3 py-2 text-sm" data-off-row>
                  <span className="flex-1">
                    <span className="font-bold">{t("cal.off")}</span> · {fmtRange(o)}
                    {o.note ? ` · ${o.note}` : ""}
                  </span>
                  <button type="button" data-off-remove={o.id} onClick={() => removeOff(o.id)} className="text-xs font-bold underline">
                    {t("cal.remove")}
                  </button>
                </li>
              ))}
              {dayBookings.map((b) => (
                <li key={b.id} className={`rounded-xl px-3 py-2 text-sm ${CHIP[b.status] ?? "bg-cream"}`}>
                  <span className="font-bold">{fmtTime(b.startsAt, locale, TZ)}</span> · {t(`kinds.${b.kind}.name`)}
                  {b.packSize ? ` (${t("admin.pack", { n: b.packSize })})` : ""} · {t(`status.${b.status}`)}
                  {b.studentName || b.studentEmail ? <span className="block font-bold">{t("cal.with")}: {b.studentName || b.studentEmail}{b.studentLevel ? ` · ${b.studentLevel}` : ""}</span> : null}
                </li>
              ))}
            </ul>
          </section>

          <section className="card bg-sun-soft p-5" data-off-form>
            <h2 className="font-display text-xl font-bold">{t("cal.addOff")}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t("cal.addOffText")}</p>
            <div className="mt-4 grid grid-cols-2 gap-3 text-sm font-bold">
              <label className="grid gap-1">
                {t("cal.from")}
                <input type="date" data-off-from value={form.from} min={today} onChange={(e) => setForm({ ...form, from: e.target.value, to: e.target.value > form.to ? e.target.value : form.to })} className={input} />
              </label>
              <label className="grid gap-1">
                {t("cal.to")}
                <input type="date" data-off-to value={form.to} min={form.from} onChange={(e) => setForm({ ...form, to: e.target.value })} className={input} />
              </label>
              <label className="col-span-2 flex items-center gap-2">
                <input type="checkbox" data-off-whole checked={form.whole} onChange={(e) => setForm({ ...form, whole: e.target.checked })} className="h-5 w-5 accent-coral" />
                {t("cal.wholeDay")}
              </label>
              {!form.whole && (
                <>
                  <label className="grid gap-1">
                    {t("cal.startTime")}
                    <input type="time" data-off-start step={1800} value={form.start} onChange={(e) => setForm({ ...form, start: e.target.value })} className={input} />
                  </label>
                  <label className="grid gap-1">
                    {t("cal.endTime")}
                    <input type="time" data-off-end step={1800} value={form.end} onChange={(e) => setForm({ ...form, end: e.target.value })} className={input} />
                  </label>
                </>
              )}
              <label className="col-span-2 grid gap-1">
                {t("cal.reason")}
                <input type="text" data-off-note maxLength={200} value={form.note} placeholder={t("cal.reasonPlaceholder")} onChange={(e) => setForm({ ...form, note: e.target.value })} className={input} />
              </label>
            </div>
            <button type="button" data-off-save onClick={addOff} className="btn btn-primary mt-4">
              {t("cal.saveOff")}
            </button>
            {msg && <p className="mt-3 rounded-xl border border-ink/10 bg-paper p-2 text-sm font-semibold" role="status" data-off-msg>{msg}</p>}
          </section>

          <section className="card bg-paper p-5" data-holidays>
            <h2 className="font-display text-xl font-bold">{t("cal.holidaysTitle")}</h2>
            <p className="mt-1 text-sm text-ink-soft">{t("cal.holidaysText")}</p>
            <ul className="mt-3 grid gap-1.5 text-sm">
              {holidays.map((h) => {
                const taken = wholeDayOff(h.day);
                return (
                  <li key={h.day} className="flex items-center gap-2 rounded-xl bg-cream px-3 py-1.5">
                    <span className="w-16 shrink-0 tabular-nums text-ink-soft">{new Date(`${h.day}T12:00:00Z`).toLocaleDateString(locale, { day: "numeric", month: "short", timeZone: "UTC" })}</span>
                    <span className="flex-1">
                      {t(`holidays.${h.key}`)}
                      {!h.official && <span className="ml-1 text-xs text-ink-soft">({t("cal.custom")})</span>}
                    </span>
                    {taken ? (
                      <span className="text-xs font-bold text-mint">✓ {t("cal.taken")}</span>
                    ) : (
                      <button type="button" data-holiday={h.day} onClick={() => takeHolidays([h])} className="min-h-8 shrink-0 whitespace-nowrap px-1 text-xs font-bold underline">
                        {t("cal.takeOff")}
                      </button>
                    )}
                  </li>
                );
              })}
            </ul>
            <button type="button" data-holidays-all onClick={() => takeHolidays(holidays.filter((h) => h.official))} className="btn btn-light mt-4 !py-2 text-sm">
              {t("cal.takeAllOfficial")}
            </button>
          </section>
        </div>
      </div>
    </div>
  );
}
