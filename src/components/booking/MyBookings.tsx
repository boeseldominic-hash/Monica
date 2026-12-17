"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { canCancel } from "@/lib/booking/slots";
import { fmtDay, fmtTime, loadPreview, loadPreviewCredits, savePreviewCredits, updatePreview, type UiBooking } from "./store";

const STATUS_COLOR: Record<string, string> = {
  requested: "bg-sun-soft", confirmed: "bg-mint-soft", declined: "bg-coral-soft", cancelled: "bg-paper", done: "bg-sky-soft", no_show: "bg-coral-soft",
};

export function MyBookings({ locale, preview, initial, credits: serverCredits }: { locale: string; preview: boolean; initial: UiBooking[]; credits: number }) {
  const t = useTranslations("booking");
  const [list, setList] = useState<UiBooking[]>(initial);
  const [ask, setAsk] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(null);

  const [credits, setCredits] = useState(serverCredits);
  useEffect(() => {
    if (!preview) return;
    setList(loadPreview());
    setCredits(loadPreviewCredits());
  }, [preview]);

  const now = Date.now();
  const active = (b: UiBooking) => b.status === "requested" || b.status === "confirmed";
  const upcoming = list.filter((b) => active(b) && Date.parse(b.startsAt) + b.minutes * 60000 > now).sort((a, b) => a.startsAt.localeCompare(b.startsAt));
  const past = list.filter((b) => !upcoming.includes(b)).sort((a, b) => b.startsAt.localeCompare(a.startsAt));

  async function cancel(b: UiBooking) {
    setAsk(null);
    if (preview) {
      updatePreview(b.id, { status: "cancelled" });
      if (b.packageId || b.paidWithCredit) {
        savePreviewCredits(loadPreviewCredits() + 1);
        setCredits(loadPreviewCredits());
      }
      setList(loadPreview());
      setMsg(t("mine.cancelled"));
      return;
    }
    const res = await fetch("/api/buchung/absagen", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: b.id }) });
    const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
    if (data.ok) {
      setList((l) => l.map((x) => (x.id === b.id ? { ...x, status: "cancelled" } : x)));
      if (b.packageId || b.paidWithCredit) setCredits((c) => c + 1);
      setMsg(t("mine.cancelled"));
    } else setMsg(data.error === "too_late" ? t("mine.tooLate") : t("errors.failed"));
  }

  const row = (b: UiBooking, showActions: boolean) => (
    <li key={b.id} className={`card flex flex-col gap-3 p-5 sm:flex-row sm:items-center ${STATUS_COLOR[b.status]}`} data-booking-row={b.status}>
      <div className="flex-1">
        <p className="font-display text-lg font-bold">{t(`kinds.${b.kind}.name`)}{b.packSize ? ` · ${t("admin.pack", { n: b.packSize })}` : ""}</p>
        <p className="font-semibold">
          {fmtDay(b.startsAt, locale)} · {fmtTime(b.startsAt, locale)}
        </p>
        <p className="mt-1 text-sm text-ink-soft">
          <span className="font-bold">{t(`status.${b.status}`)}</span> · {b.price} USD · {b.paidWithCredit ? t("mine.withCredit") : b.paid ? t("mine.paid") : t("mine.unpaid")}
        </p>
      </div>
      {showActions && (
        <div className="flex flex-wrap gap-2">
          {b.status === "confirmed" && b.meetLink && (
            <a href={b.meetLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary !py-2 text-sm">{t("mine.meet")}</a>
          )}
          {canCancel(b.startsAt, b.status, now) ? (
            ask === b.id ? (
              <>
                <button type="button" className="btn btn-light !py-2 text-sm" data-cancel-yes onClick={() => cancel(b)}>{t("mine.cancelYes")}</button>
                <button type="button" className="btn btn-light !py-2 text-sm" onClick={() => setAsk(null)}>{t("mine.cancelNo")}</button>
              </>
            ) : (
              <button type="button" className="btn btn-light !py-2 text-sm" data-cancel onClick={() => setAsk(b.id)}>{t("mine.cancel")}</button>
            )
          ) : (
            <span className="max-w-56 text-xs text-ink-soft">{t("mine.tooLate")}</span>
          )}
        </div>
      )}
    </li>
  );

  return (
    <div className="grid gap-8" data-mine>
      <div className="grid gap-4 sm:grid-cols-2">
        <div className="card bg-sun-soft p-6">
          <p className="text-sm font-bold uppercase tracking-widest text-ink-soft">{t("mine.credits")}</p>
          <p className="mt-1 font-display text-4xl font-bold" data-credits>{t("mine.creditsText", { n: credits })}</p>
          <p className="mt-2 text-sm text-ink-soft">{t("mine.creditsHint")}</p>
        </div>
        <div className="card flex flex-col items-start justify-between gap-4 bg-mint-soft p-6">
          <p className="font-display text-2xl font-bold">{t("mine.book")}</p>
          <Link href="/buchen?art=lesson" className="btn btn-primary">{t("mine.book")}</Link>
        </div>
      </div>
      <div data-mine-msg role="status">{msg && <p className="rounded-xl border border-ink/15 bg-paper p-3 font-semibold">{msg}</p>}</div>
      <section>
        <h2 className="font-display text-2xl font-bold">{t("mine.upcoming")}</h2>
        <div data-mine-up>
          {upcoming.length ? <ul className="mt-4 grid gap-3">{upcoming.map((b) => row(b, true))}</ul> : <p className="mt-3 text-ink-soft">{t("mine.none")}</p>}
        </div>
      </section>
      <section data-mine-past>
        {past.length > 0 && (
          <>
            <h2 className="font-display text-2xl font-bold">{t("mine.past")}</h2>
            <ul className="mt-4 grid gap-3">{past.slice(0, 30).map((b) => row(b, false))}</ul>
          </>
        )}
      </section>
    </div>
  );
}
