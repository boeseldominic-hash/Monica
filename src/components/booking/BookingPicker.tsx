"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LoginForm } from "@/components/LoginForm";
import { DEMO_AVAILABILITY, KIND, freeSlots, type BookingKind } from "@/lib/booking/slots";
import { fmtDay, fmtTime, loadPreview, savePreview } from "./store";

const KINDS: BookingKind[] = ["trial", "lesson", "native"];
const COLORS: Record<BookingKind, string> = { trial: "bg-mint-soft", lesson: "bg-sun-soft", native: "bg-sky-soft" };

export function BookingPicker({
  locale,
  initialKind,
  preview,
  loggedIn,
  credits,
}: {
  locale: string;
  initialKind: BookingKind;
  preview: boolean;
  loggedIn: boolean;
  credits: number;
}) {
  const t = useTranslations("booking");
  const [kind, setKind] = useState<BookingKind>(initialKind);
  const [slots, setSlots] = useState<string[] | null>(null);
  const [teacherTz, setTeacherTz] = useState("America/Mexico_City");
  const [day, setDay] = useState<string | null>(null);
  const [slot, setSlot] = useState<string | null>(null);
  const [note, setNote] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [tz, setTz] = useState("UTC");
  const [reload, setReload] = useState(0);

  useEffect(() => setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC"), []);

  // Freie Termine laden (Vorschau: im Browser berechnet, mit den eigenen Vorschau-Buchungen als belegt)
  useEffect(() => {
    let alive = true;
    setSlots(null);
    setDay(null);
    setSlot(null);
    setError(null);
    const { teacher, minutes } = KIND[kind];
    const local = () => {
      const busy = loadPreview().filter((b) => b.teacher === teacher && (b.status === "requested" || b.status === "confirmed"));
      return freeSlots(DEMO_AVAILABILITY[teacher], busy, minutes);
    };
    if (preview) {
      setSlots(local());
      setTeacherTz(DEMO_AVAILABILITY[teacher].timezone);
      return;
    }
    fetch(`/api/buchung/termine?art=${kind}`)
      .then((r) => r.json())
      .then((d: { slots: string[]; timezone: string }) => {
        if (!alive) return;
        setSlots(d.slots ?? []);
        setTeacherTz(d.timezone);
      })
      .catch(() => alive && setSlots([]));
    return () => {
      alive = false;
    };
  }, [kind, preview, reload]);

  // Nach Tagen gruppieren (in der Zeitzone des Besuchers)
  const days = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of slots ?? []) {
      const key = new Intl.DateTimeFormat("en-CA", { timeZone: tz, year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date(s));
      map.set(key, [...(map.get(key) ?? []), s]);
    }
    return [...map.entries()];
  }, [slots, tz]);

  useEffect(() => {
    if (days.length && !day) setDay(days[0][0]);
  }, [days, day]);

  const times = days.find(([d]) => d === day)?.[1] ?? [];
  const info = KIND[kind];

  async function submit() {
    if (!slot) return;
    setState("sending");
    setError(null);
    const res = await fetch("/api/buchung", {
      method: "POST",
      headers: { "content-type": "application/json" },
      body: JSON.stringify({ art: kind, startsAt: slot, note }),
    }).catch(() => null);
    const data = res ? ((await res.json().catch(() => ({}))) as { error?: string; preview?: boolean }) : { preview: preview };
    if (data.error) {
      setError(data.error);
      setState("idle");
      return;
    }
    if (preview || data.preview) {
      const useCredit = kind === "lesson" && credits > 0;
      savePreview([
        ...loadPreview(),
        { id: `p-${Date.now()}`, teacher: info.teacher, kind, startsAt: slot, minutes: info.minutes, status: "requested", price: info.price, paid: useCredit, paidWithCredit: useCredit, note: note || null },
      ]);
    }
    setState("done");
  }

  if (state === "done") {
    return (
      <div className="card bg-mint-soft p-8" data-booking-done>
        <p className="font-display text-3xl font-bold">{t("doneTitle")}</p>
        <p className="mt-2 max-w-xl text-ink-soft">{t("doneText")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/schueler" className="btn btn-primary">{t("toMine")}</Link>
          <button type="button" className="btn btn-light" onClick={() => { setState("idle"); setNote(""); setReload((n) => n + 1); }}>
            {t("another")}
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="grid min-w-0 gap-8 [&>*]:min-w-0" data-booking>
      {preview && <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">{t("previewNote")}</p>}

      <section>
        <h2 className="font-display text-2xl font-bold">{t("step1")}</h2>
        <div className="mt-4 grid gap-4 md:grid-cols-3">
          {KINDS.map((k) => (
            <button
              key={k}
              type="button"
              data-kind={k}
              aria-pressed={kind === k}
              onClick={() => setKind(k)}
              className={`card p-5 text-left transition ${COLORS[k]} ${kind === k ? "ring-4 ring-coral" : "opacity-80 hover:opacity-100"}`}
            >
              <span className="block font-display text-lg font-bold">{t(`kinds.${k}.name`)}</span>
              <span className="mt-1 block text-sm text-ink-soft">{t(`kinds.${k}.desc`)}</span>
              <span className="mt-3 inline-block rounded-full border-2 border-ink bg-paper px-3 py-0.5 text-sm font-bold">
                {t("meta", { minutes: KIND[k].minutes, price: KIND[k].price })}
              </span>
            </button>
          ))}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold">{t("step2")}</h2>
          <p className="text-sm text-ink-soft">{t("timezone", { tz: tz.replace(/_/g, " ") })}</p>
        </div>
        {slots === null ? (
          <p className="mt-4 text-ink-soft">{t("loading")}</p>
        ) : days.length === 0 ? (
          <p className="card mt-4 p-5">{t("noSlots")}</p>
        ) : (
          <div className="mt-4 flex gap-3 overflow-x-auto pb-2" data-days>
            {days.map(([d, list]) => (
              <button
                key={d}
                type="button"
                data-day={d}
                onClick={() => { setDay(d); setSlot(null); }}
                className={`shrink-0 rounded-2xl border-2 border-ink px-4 py-3 text-left ${day === d ? "bg-sun" : "bg-paper hover:bg-sun-soft"}`}
              >
                <span className="block text-xs font-bold uppercase text-ink-soft">{new Intl.DateTimeFormat(locale, { weekday: "short", timeZone: tz }).format(new Date(list[0]))}</span>
                <span className="block font-display text-xl font-bold">{new Intl.DateTimeFormat(locale, { day: "numeric", month: "short", timeZone: tz }).format(new Date(list[0]))}</span>
                <span className="block text-xs text-ink-soft">{list.length} ×</span>
              </button>
            ))}
          </div>
        )}
      </section>

      {day && times.length > 0 && (
        <section>
          <h2 className="font-display text-2xl font-bold">{t("step3")}</h2>
          <p className="mt-1 text-ink-soft">{fmtDay(times[0], locale, tz)}</p>
          <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-5 md:grid-cols-6" data-times>
            {times.map((s) => (
              <button
                key={s}
                type="button"
                data-slot={s}
                onClick={() => setSlot(s)}
                className={`rounded-xl border-2 border-ink px-2 py-2 font-semibold ${slot === s ? "bg-coral text-white" : "bg-paper hover:bg-sun-soft"}`}
              >
                {fmtTime(s, locale, tz)}
              </button>
            ))}
          </div>
        </section>
      )}

      {slot && (
        <section className="card bg-paper p-6" data-confirm>
          <h2 className="font-display text-2xl font-bold">{t("step4")}</h2>
          <p className="mt-3 text-lg font-semibold">
            {t("summary", { kind: t(`kinds.${kind}.name`), date: fmtDay(slot, locale, tz), time: fmtTime(slot, locale, tz) })}
          </p>
          {teacherTz !== tz && <p className="text-sm text-ink-soft">{t("teacherTime", { time: fmtTime(slot, locale, teacherTz) })}</p>}
          {loggedIn || preview ? (
            <>
              <label className="mt-5 grid gap-1.5 text-sm font-bold">
                {t("note")}
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder={t("notePlaceholder")}
                  className="rounded-2xl border-2 border-ink bg-cream px-4 py-3 font-normal outline-none focus:bg-paper focus:ring-4 focus:ring-sun"
                />
              </label>
              <p className="mt-4 text-sm text-ink-soft">{kind === "lesson" && credits > 0 ? t("credit", { n: credits }) : t("pay")}</p>
              {error && <p className="mt-4 rounded-xl border-2 border-ink bg-coral-soft p-3 font-semibold" role="alert">{t(`errors.${error}` as "errors.failed")}</p>}
              <button type="button" data-submit onClick={submit} disabled={state === "sending"} className="btn btn-primary mt-5">
                {state === "sending" ? t("sending") : t("submit")}
              </button>
            </>
          ) : (
            <div className="mt-5">
              <p className="font-semibold">{t("loginFirst")}</p>
              <LoginForm locale={locale} next={`/${locale}/buchen?art=${kind}`} />
            </div>
          )}
        </section>
      )}
    </div>
  );
}
