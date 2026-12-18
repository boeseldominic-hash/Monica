"use client";

import { useEffect, useMemo, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LoginForm } from "@/components/LoginForm";
import { DEMO_AVAILABILITY, KIND, PACKS, PICK_KINDS, freeSlots, isPack, type BookingKind, type PickKind } from "@/lib/booking/slots";
import { fmtDay, fmtTime, loadPreview, loadPreviewCredits, loadPreviewAvail, loadPreviewTimeOff, previewStudentName, savePreview, savePreviewCredits } from "./store";
import { MonthGrid, dayKey } from "./MonthGrid";
import { DEFAULT_PRICING, PREVIEW_STUDENT, fmtPrice, loadPreviewPricing, priceFor, round2, type PricingState } from "@/lib/pricing";

const COLORS: Record<PickKind, string> = { trial: "bg-mint-soft", lesson: "bg-paper", pack5: "bg-sun-soft", pack10: "bg-sun-soft", native: "bg-sky-soft" };
const WEEK = 7 * 86400_000;

export function BookingPicker({
  locale,
  initialKind,
  preview,
  loggedIn,
  credits: serverCredits,
  pricing: serverPricing = DEFAULT_PRICING,
  studentId = null,
  referred = false,
}: {
  locale: string;
  initialKind: PickKind;
  preview: boolean;
  loggedIn: boolean;
  credits: number;
  /** Preise und Rabatte (für alle und für diesen Schüler) */
  pricing?: PricingState;
  studentId?: string | null;
  /** Über eine Empfehlung gekommen: Probestunde gratis */
  referred?: boolean;
}) {
  const t = useTranslations("booking");
  const [kind, setKind] = useState<PickKind>(initialKind);
  const base: BookingKind = isPack(kind) ? "lesson" : kind;
  const pack = isPack(kind) ? PACKS[kind] : null;
  const [slots, setSlots] = useState<string[] | null>(null);
  const [teacherTz, setTeacherTz] = useState("America/Mexico_City");
  const [tz, setTz] = useState("UTC");
  const [day, setDay] = useState<string | null>(null);
  const [picked, setPicked] = useState<string[]>([]);
  const [note, setNote] = useState("");
  // Ergebnis des Einstufungstests als Notiz für Monica vorschlagen
  useEffect(() => {
    if (base !== "trial") return;
    try {
      const r = JSON.parse(localStorage.getItem("dcm-placement-v1") || "null");
      if (r?.level) setNote((n) => n || t("placementNote", { level: r.level }));
    } catch {}
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [base]);
  // Empfehlungscode (aus dem Link gemerkt oder eingetippt)
  const [refCode, setRefCode] = useState("");
  const [refResult, setRefResult] = useState<string | null>(referred ? "ok" : null);
  useEffect(() => {
    const m = document.cookie.match(/(?:^|; )dcm_ref=([A-Z0-9]{4,12})/);
    if (m) setRefCode((c) => c || m[1]);
    if (preview && localStorage.getItem("dcm-ref-preview")) setRefResult("ok");
  }, [preview]);
  const freeTrial = base === "trial" && refResult === "ok";
  async function applyRef() {
    const code = refCode.trim().toUpperCase();
    if (!/^[A-Z0-9]{4,12}$/.test(code)) return setRefResult("invalid");
    const res = await fetch("/api/empfehlung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ code }) }).catch(() => null);
    const d = res ? ((await res.json().catch(() => ({}))) as { result?: string; preview?: boolean }) : { result: "failed" };
    // Vorschau ohne Datenbank: jeder gültig aussehende Code gilt
    if (preview || d.preview) localStorage.setItem("dcm-ref-preview", code);
    setRefResult(d.result === "already" ? "ok" : d.result ?? "failed");
  }
  const [state, setState] = useState<"idle" | "sending" | "done">("idle");
  const [error, setError] = useState<string | null>(null);
  const [reload, setReload] = useState(0);
  const [credits, setCredits] = useState(serverCredits);
  const [pricingState, setPricingState] = useState(serverPricing);
  const who = preview ? PREVIEW_STUDENT : studentId;
  const priceOf = (k: PickKind) => priceFor(pricingState, k, who);
  const cur = priceOf(kind);

  useEffect(() => {
    setTz(Intl.DateTimeFormat().resolvedOptions().timeZone || "UTC");
    if (preview) {
      setCredits(loadPreviewCredits());
      setPricingState(loadPreviewPricing(serverPricing));
    }
  }, [preview]);

  // Freie Termine laden (Vorschau: im Browser berechnet, eigene Buchungen und Auszeiten gelten als belegt)
  useEffect(() => {
    let alive = true;
    setSlots(null);
    setDay(null);
    setPicked([]);
    setError(null);
    const { teacher, minutes } = KIND[base];
    if (preview) {
      const busy = loadPreview().filter((b) => b.teacher === teacher && (b.status === "requested" || b.status === "confirmed"));
      const off = loadPreviewTimeOff()
        .filter((o) => o.teacher === teacher)
        .map((o) => ({ startsAt: o.startsAt, minutes: (Date.parse(o.endsAt) - Date.parse(o.startsAt)) / 60000 }));
      setSlots(freeSlots(loadPreviewAvail(DEMO_AVAILABILITY[teacher]), [...busy, ...off], minutes));
      setTeacherTz(DEMO_AVAILABILITY[teacher].timezone);
      return;
    }
    fetch(`/api/buchung/termine?art=${base}`)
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
  }, [base, preview, reload]);

  // Freie Zeiten je Tag (in der Zeitzone des Besuchers)
  const byDay = useMemo(() => {
    const map = new Map<string, string[]>();
    for (const s of slots ?? []) map.set(dayKey(s, tz), [...(map.get(dayKey(s, tz)) ?? []), s]);
    return map;
  }, [slots, tz]);
  const slotSet = useMemo(() => new Set(slots ?? []), [slots]);

  useEffect(() => {
    if (slots?.length && !day) setDay(dayKey(slots[0], tz));
  }, [slots, day, tz]);

  const times = day ? byDay.get(day) ?? [] : [];
  const max = pack?.size ?? 1;
  const pickedSorted = [...picked].sort();

  function toggle(s: string) {
    setError(null);
    if (!pack) return setPicked([s]);
    setPicked((p) => (p.includes(s) ? p.filter((x) => x !== s) : p.length < max ? [...p, s] : p));
  }

  // Gleiche Uhrzeit in den folgenden Wochen dazunehmen, solange sie frei ist
  function weekly() {
    if (!pack || !picked.length) return;
    const next = [...picked];
    let at = Date.parse(pickedSorted[pickedSorted.length - 1]);
    for (let i = 0; i < 26 && next.length < max; i++) {
      at += WEEK;
      const iso = new Date(at).toISOString();
      if (slotSet.has(iso) && !next.includes(iso)) next.push(iso);
    }
    setPicked(next);
  }

  async function submit() {
    if (!picked.length) return;
    setState("sending");
    setError(null);
    const req = pack
      ? fetch("/api/buchung/paket", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ size: pack.size, starts: pickedSorted, note, tz }) })
      : fetch("/api/buchung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ art: base, startsAt: picked[0], note, tz, ref: base === "trial" ? refCode.trim() || undefined : undefined }) });
    const res = await req.catch(() => null);
    const data = res ? ((await res.json().catch(() => ({}))) as { error?: string; preview?: boolean }) : { preview };
    if (data.error) {
      setError(data.error);
      setState("idle");
      return;
    }
    if (preview || data.preview) {
      const info = KIND[base];
      const pid = `pk-${Date.now()}`;
      const useCredit = !pack && base === "lesson" && credits > 0;
      savePreview([
        ...loadPreview(),
        ...pickedSorted.map((s, i) => ({
          id: `p-${Date.now()}-${i}`, teacher: info.teacher, kind: base, startsAt: s, minutes: info.minutes, status: "requested" as const,
          price: freeTrial ? 0 : pack ? round2(cur.final / pack.size) : cur.final, paid: useCredit || freeTrial, paidWithCredit: useCredit, note: note || null,
          packageId: pack ? pid : null, packSize: pack?.size ?? null, studentName: previewStudentName(t("previewStudent")),
        })),
      ]);
      if (pack) savePreviewCredits(loadPreviewCredits() + pack.size - picked.length);
      if (useCredit) savePreviewCredits(credits - 1);
    }
    setState("done");
  }

  // Fragen vor der Buchung: an Dominic bei seiner Sprechpraxis, sonst an Monica
  const dom = base === "native";
  const askCard = (
    <div className={`card flex flex-col items-start gap-4 p-5 sm:flex-row sm:items-center ${dom ? "bg-mint-soft" : "bg-sky-soft"}`} data-ask-monica={dom ? "dominic" : "monica"}>
      <span className="grid h-14 w-14 shrink-0 place-items-center overflow-hidden rounded-full bg-paper">
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={dom ? "/dominic.webp" : "/monica.webp"} alt="" className="h-full w-full object-cover object-top" />
      </span>
      <div className="flex-1">
        <p className="font-display text-lg font-bold">{t(dom ? "ask.titleDominic" : "ask.title")}</p>
        <p className="text-sm text-ink-soft">{t(dom ? "ask.textDominic" : "ask.text")}</p>
      </div>
      <Link href={dom ? { pathname: "/nachrichten", query: { mit: "dominic" } } : "/nachrichten"} className="btn btn-primary !py-2.5 text-sm">
        {t(dom ? "ask.ctaDominic" : "ask.cta")}
      </Link>
    </div>
  );

  if (state === "done") {
    return (
      <div className="card bg-mint-soft p-8" data-booking-done>
        <p className="font-display text-3xl font-bold">{t("doneTitle")}</p>
        <p className="mt-2 max-w-xl text-ink-soft">{pack ? t("pack.doneText", { n: picked.length, rest: pack.size - picked.length }) : t(dom ? "doneTextDominic" : "doneText")}</p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/schueler" className="btn btn-primary">{t("toMine")}</Link>
          {dom && (
            <Link href={{ pathname: "/nachrichten", query: { mit: "dominic" } }} className="btn btn-light" data-write-dominic>
              {t("ask.ctaDominic")}
            </Link>
          )}
          <button
            type="button"
            className="btn btn-light"
            onClick={() => {
              setState("idle");
              setNote("");
              if (preview) setCredits(loadPreviewCredits());
              setReload((n) => n + 1);
            }}
          >
            {t("another")}
          </button>
        </div>
      </div>
    );
  }

  const pickedDays = new Map<string, number>();
  for (const s of picked) pickedDays.set(dayKey(s, tz), (pickedDays.get(dayKey(s, tz)) ?? 0) + 1);
  const today = dayKey(new Date().toISOString(), tz);
  const lastDay = slots?.length ? dayKey(slots[slots.length - 1], tz) : today;

  return (
    <div className="grid min-w-0 gap-8 [&>*]:min-w-0" data-booking>
      {preview && <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">{t("previewNote")}</p>}
      {askCard}

      <section>
        <h2 className="font-display text-2xl font-bold">{t("step1")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {PICK_KINDS.map((k) => {
            const p = isPack(k) ? PACKS[k] : null;
            return (
              <button
                key={k}
                type="button"
                data-kind={k}
                aria-pressed={kind === k}
                onClick={() => setKind(k)}
                className={`card p-5 text-left transition ${COLORS[k]} ${kind === k ? "ring-2 ring-ink" : "opacity-80 hover:opacity-100"}`}
              >
                <span className="block font-display text-lg font-bold">{t(`kinds.${k}.name`)}</span>
                <span className="mt-1 block text-sm text-ink-soft">{t(`kinds.${k}.desc`, { per: p ? fmtPrice(round2(priceOf(k).final / p.size)) : "" })}</span>
                <span className="mt-3 inline-block rounded-full border border-ink/10 bg-paper px-3 py-0.5 text-sm font-bold">
                  {p ? t("pack.meta", { n: p.size, price: fmtPrice(priceOf(k).final) }) : t("meta", { minutes: KIND[k as BookingKind].minutes, price: fmtPrice(priceOf(k).final) })}
                </span>
                {priceOf(k).percent > 0 && (
                  <span className="mt-2 block text-xs font-bold text-coral" data-kind-discount>
                    <s className="text-ink-soft">{t("instead", { price: fmtPrice(priceOf(k).base) })}</s> · −{priceOf(k).percent} %
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </section>

      <section>
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-bold">{pack ? t("pack.step2", { n: pack.size }) : t("step2")}</h2>
          <p className="text-sm text-ink-soft">{t("timezone", { tz: tz.replace(/_/g, " ") })}</p>
        </div>
        {pack && <p className="mt-1 max-w-2xl text-ink-soft">{t("pack.hint", { months: pack.months })}</p>}
        {slots === null ? (
          <p className="mt-4 text-ink-soft">{t("loading")}</p>
        ) : slots.length === 0 ? (
          <p className="card mt-4 p-5">{t("noSlots")}</p>
        ) : (
          <div className="mt-4 grid gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1fr)]">
            <MonthGrid
              locale={locale}
              from={today}
              to={lastDay}
              initial={slots[0] ? dayKey(slots[0], tz) : today}
              selected={day}
              onSelect={setDay}
              isEnabled={(d) => byDay.has(d)}
              renderDay={(d) => {
                const chosen = pickedDays.get(d) ?? 0;
                return (
                  <>
                    {byDay.has(d) && !chosen && <span className="absolute bottom-1 h-1.5 w-1.5 rounded-full bg-mint" />}
                    {chosen > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-coral px-1 text-[11px] text-white">{chosen}</span>}
                  </>
                );
              }}
              dayTitle={(d) => (byDay.has(d) ? t("cal.free", { n: byDay.get(d)!.length }) : undefined)}
              legend={
                <>
                  <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-mint" />{t("cal.legendFree")}</span>
                  {pack && <span className="inline-flex items-center gap-1.5"><span className="h-2 w-2 rounded-full bg-coral" />{t("cal.legendPicked")}</span>}
                </>
              }
            />

            <div className="min-w-0">
              {day && times.length > 0 ? (
                <>
                  <p className="font-display text-xl font-bold">{fmtDay(times[0], locale, tz)}</p>
                  <div className="mt-3 grid grid-cols-3 gap-2 sm:grid-cols-4" data-times>
                    {times.map((s) => {
                      const on = picked.includes(s);
                      const full = !on && pack !== null && picked.length >= max;
                      return (
                        <button
                          key={s}
                          type="button"
                          data-slot={s}
                          disabled={full}
                          aria-pressed={on}
                          onClick={() => toggle(s)}
                          className={`rounded-xl border border-ink/10 px-2 py-2 font-semibold ${on ? "bg-coral text-white" : "bg-paper hover:bg-sun-soft"} disabled:opacity-40`}
                        >
                          {fmtTime(s, locale, tz)}
                        </button>
                      );
                    })}
                  </div>
                </>
              ) : (
                <p className="text-ink-soft">{t("cal.pickDay")}</p>
              )}

              {pack && (
                <div className="card mt-6 bg-sun-soft p-5" data-picked>
                  <p className="font-display text-lg font-bold">{t("pack.picked", { n: picked.length, size: pack.size })}</p>
                  {picked.length ? (
                    <ul className="mt-3 grid gap-1.5 text-sm">
                      {pickedSorted.map((s) => (
                        <li key={s} className="flex items-center justify-between gap-2 rounded-xl bg-paper px-3 py-1.5">
                          <span>
                            {fmtDay(s, locale, tz)} · {fmtTime(s, locale, tz)}
                          </span>
                          <button type="button" data-unpick={s} onClick={() => toggle(s)} aria-label={t("pack.remove")} className="px-1 font-bold text-ink-soft hover:text-coral">
                            ✕
                          </button>
                        </li>
                      ))}
                    </ul>
                  ) : (
                    <p className="mt-2 text-sm text-ink-soft">{t("pack.empty")}</p>
                  )}
                  {picked.length > 0 && picked.length < pack.size && (
                    <button type="button" data-weekly onClick={weekly} className="btn btn-light mt-4 !py-2 text-sm">
                      {t("pack.weekly")}
                    </button>
                  )}
                </div>
              )}
            </div>
          </div>
        )}
      </section>

      {picked.length > 0 && (
        <section className="card bg-paper p-6" data-confirm>
          <h2 className="font-display text-2xl font-bold">{t("step4")}</h2>
          {pack ? (
            <p className="mt-3 text-lg font-semibold">
              {t("pack.summary", { name: t(`kinds.${kind}.name`), n: picked.length, rest: pack.size - picked.length, price: fmtPrice(cur.final) })}
            </p>
          ) : (
            <>
              <p className="mt-3 text-lg font-semibold">
                {t("summary", { kind: t(`kinds.${base}.name`), date: fmtDay(picked[0], locale, tz), time: fmtTime(picked[0], locale, tz) })}
              </p>
              {teacherTz !== tz && <p className="text-sm text-ink-soft">{t("teacherTime", { time: fmtTime(picked[0], locale, teacherTz) })}</p>}
            </>
          )}
          {freeTrial ? (
            <p className="mt-2 text-sm font-bold text-ink" data-confirm-free>
              🎁 {t("referral.free")} <s className="font-normal text-ink-soft">{t("instead", { price: fmtPrice(cur.final) })}</s>
            </p>
          ) : cur.percent > 0 && (
            <p className="mt-2 text-sm font-bold text-coral" data-confirm-discount>
              {t("discount", { percent: cur.percent })} · {fmtPrice(cur.final)} USD <s className="text-ink-soft">{t("instead", { price: fmtPrice(cur.base) })}</s>
            </p>
          )}
          {loggedIn || preview ? (
            <>
              <label className="mt-5 grid gap-1.5 text-sm font-bold">
                {t(dom ? "noteDominic" : "note")}
                <textarea
                  value={note}
                  onChange={(e) => setNote(e.target.value)}
                  maxLength={500}
                  rows={3}
                  placeholder={t(dom ? "notePlaceholderDominic" : "notePlaceholder")}
                  className="rounded-2xl border border-ink/10 bg-cream px-4 py-3 font-normal outline-none focus:bg-paper focus:ring-4 focus:ring-sun"
                />
              </label>
              {base === "trial" && !(referred && refResult === "ok") && (
                <div className="mt-5" data-referral>
                  <label htmlFor="ref-code" className="text-sm font-bold">{t("referral.label")}</label>
                  <div className="mt-1.5 flex flex-wrap gap-2">
                    <input
                      id="ref-code"
                      value={refCode}
                      onChange={(e) => {
                        setRefCode(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, "").slice(0, 12));
                        if (refResult !== "ok") setRefResult(null);
                      }}
                      disabled={refResult === "ok"}
                      placeholder="LAURA25"
                      className="w-40 rounded-2xl border border-ink/10 bg-cream px-4 py-2 font-mono uppercase outline-none focus:bg-paper focus:ring-4 focus:ring-sun disabled:opacity-70"
                    />
                    {refResult !== "ok" && (
                      <button type="button" data-ref-apply onClick={applyRef} disabled={!refCode} className="btn btn-light !py-2 text-sm">
                        {t("referral.apply")}
                      </button>
                    )}
                  </div>
                  {refResult && (
                    <p className={`mt-1.5 text-sm ${refResult === "ok" ? "font-bold text-ink" : "text-coral"}`} data-ref-result={refResult}>
                      {t(`referral.result.${refResult}` as "referral.result.ok")}
                    </p>
                  )}
                </div>
              )}
              <p className="mt-4 text-sm text-ink-soft">{freeTrial ? t("referral.noPay") : !pack && base === "lesson" && credits > 0 ? t("credit", { n: credits }) : t(dom ? "payDominic" : "pay")}</p>
              {error && <p className="mt-4 rounded-xl border border-ink/10 bg-coral-soft p-3 font-semibold" role="alert">{t(`errors.${error}` as "errors.failed")}</p>}
              <button type="button" data-submit onClick={submit} disabled={state === "sending"} className="btn btn-primary mt-5">
                {state === "sending" ? t("sending") : pack ? t("pack.submit") : t("submit")}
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
