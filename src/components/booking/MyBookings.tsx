"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { canCancel } from "@/lib/booking/slots";
import { PREVIEW_ME, previewSend } from "@/components/chat/store";
import { PayPalPay } from "@/components/billing/PayPalPay";
import { fmtDay, fmtTime, loadPreview, loadPreviewCredits, savePreview, savePreviewCredits, updatePreview, type UiBooking } from "./store";

const STATUS_COLOR: Record<string, string> = {
  requested: "bg-sun-soft", confirmed: "bg-mint-soft", declined: "bg-coral-soft", cancelled: "bg-paper", done: "bg-sky-soft", no_show: "bg-coral-soft",
};

export function MyBookings({
  locale,
  preview,
  initial,
  credits: serverCredits,
  canPay = false,
  paypalMe = null,
  paid = false,
}: {
  locale: string;
  preview: boolean;
  initial: UiBooking[];
  credits: number;
  /** Stripe eingerichtet (oder Vorschau): Knopf "Jetzt bezahlen" */
  canPay?: boolean;
  /** PayPal.me-Name: Knopf "Mit PayPal zahlen" (von Hand bestätigt) */
  paypalMe?: string | null;
  /** Rückkehr von Stripe nach erfolgreicher Zahlung */
  paid?: boolean;
}) {
  const t = useTranslations("booking");
  const tc = useTranslations("chat");
  const tp = useTranslations("paypal");
  const [list, setList] = useState<UiBooking[]>(initial);
  const [ask, setAsk] = useState<string | null>(null);
  const [msg, setMsg] = useState<string | null>(paid ? t("mine.paidThanks") : null);
  const [paying, setPaying] = useState<string | null>(null);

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

  // Offene Pakete: mindestens eine Stunde bestätigt, noch nicht bezahlt
  const openPacks = [...new Map(list.filter((b) => b.packageId && !b.paid).map((b) => [b.packageId!, b])).values()].filter((b) =>
    list.some((x) => x.packageId === b.packageId && x.status === "confirmed"),
  );
  const payable = (b: UiBooking) => b.status === "confirmed" && !b.paid && !b.paidWithCredit && !b.packageId;

  async function pay(target: { bookingId?: string; packageId?: string }) {
    const key = target.bookingId ?? target.packageId!;
    if (preview) {
      const all = loadPreview().map((x) => (x.id === target.bookingId || (target.packageId && x.packageId === target.packageId) ? { ...x, paid: true } : x));
      savePreview(all);
      setList(all);
      setMsg(t("mine.payPreview"));
      return;
    }
    setPaying(key);
    const res = await fetch("/api/zahlung/checkout", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...target, locale }) });
    const data = (await res.json().catch(() => ({}))) as { url?: string };
    if (data.url) location.href = data.url;
    else {
      setPaying(null);
      setMsg(t("mine.payError"));
    }
  }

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

  // Monica/Dominic schlägt eine neue Zeit vor: annehmen (Stunde wandert, ist bestätigt) oder ablehnen (alte Zeit bleibt)
  async function answer(b: UiBooking, accept: boolean) {
    const to = b.proposedStartsAt!;
    const patch: Partial<UiBooking> = accept ? { startsAt: to, proposedStartsAt: null, status: "confirmed" } : { proposedStartsAt: null };
    if (preview) {
      updatePreview(b.id, patch);
      const when = `${fmtDay(to, locale)}, ${fmtTime(to, locale)}`;
      previewSend(PREVIEW_ME, false, t(accept ? "mine.answerAccept" : "mine.answerDecline", { when }), "", b.teacher);
    } else {
      const res = await fetch("/api/buchung/vorschlag", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ id: b.id, accept }) });
      const data = (await res.json().catch(() => ({}))) as { ok?: boolean; error?: string };
      if (!data.ok) {
        if (data.error === "no_proposal") setList((l) => l.map((x) => (x.id === b.id ? { ...x, proposedStartsAt: null } : x)));
        return setMsg(data.error === "taken" ? t("mine.proposalTaken") : t("errors.failed"));
      }
    }
    setList((l) => l.map((x) => (x.id === b.id ? { ...x, ...patch } : x)));
    setMsg(t(accept ? "mine.proposalAccepted" : "mine.proposalDeclined"));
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
        {showActions && b.proposedStartsAt && (
          <div className="mt-3 rounded-2xl border-2 border-ink bg-paper p-3" data-proposal>
            <p className="text-sm font-bold">{t("mine.proposal", { teacher: b.teacher === "dominic" ? "Dominic" : "Monica" })}</p>
            <p className="font-display text-lg font-bold text-coral">{fmtDay(b.proposedStartsAt, locale)} · {fmtTime(b.proposedStartsAt, locale)}</p>
            <div className="mt-2 flex flex-wrap gap-2">
              <button type="button" className="btn btn-primary !py-1.5 text-sm" data-proposal-accept onClick={() => answer(b, true)}>{t("mine.proposalAccept")}</button>
              <button type="button" className="btn btn-light !py-1.5 text-sm" data-proposal-decline onClick={() => answer(b, false)}>{t("mine.proposalDecline")}</button>
            </div>
          </div>
        )}
      </div>
      {showActions && (
        <div className="flex flex-wrap gap-2 sm:max-w-[55%] sm:justify-end">
          {canPay && payable(b) && (
            <button type="button" data-pay={b.id} disabled={paying === b.id} onClick={() => pay({ bookingId: b.id })} className="btn btn-primary !py-2 text-sm">
              {t("mine.pay")}
            </button>
          )}
          {paypalMe && payable(b) && (
            <PayPalPay
              name={paypalMe}
              amount={b.price}
              teacher={b.teacher}
              preview={preview}
              compact
              note={tp("noteBooking", { price: String(b.price), date: fmtDay(b.startsAt, locale), time: fmtTime(b.startsAt, locale) })}
            />
          )}
          {b.status === "confirmed" && b.meetLink && (
            <a href={b.meetLink} target="_blank" rel="noopener noreferrer" className="btn btn-primary !py-2 text-sm">{t("mine.meet")}</a>
          )}
          {b.teacher === "dominic" && (b.status === "requested" || b.status === "confirmed") && (
            <Link href={{ pathname: "/nachrichten", query: { mit: "dominic" } }} className="btn btn-light !py-2 text-sm" data-write-dominic>{tc("writeDominic")}</Link>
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
      {(canPay || paypalMe) && openPacks.length > 0 && (
        <div className="grid gap-3" data-open-packs>
          {openPacks.map((b) => (
            <div key={b.packageId} className="card flex flex-wrap items-center justify-between gap-3 bg-coral-soft p-5">
              <p className="font-display text-lg font-bold">
                {t("mine.packOpen")} · {t("admin.pack", { n: b.packSize ?? 5 })}
              </p>
              {canPay && (
                <button type="button" data-pay-pack={b.packageId} disabled={paying === b.packageId} onClick={() => pay({ packageId: b.packageId! })} className="btn btn-primary !py-2 text-sm">
                  {t("mine.payPack", { price: Math.round(b.price * (b.packSize ?? 5) * 100) / 100 })}
                </button>
              )}
              {paypalMe && (
                <PayPalPay
                  name={paypalMe}
                  amount={Math.round(b.price * (b.packSize ?? 5) * 100) / 100}
                  preview={preview}
                  compact
                  note={tp("notePack", { price: String(Math.round(b.price * (b.packSize ?? 5) * 100) / 100), n: b.packSize ?? 5 })}
                />
              )}
            </div>
          ))}
        </div>
      )}
      <div data-mine-msg role="status">{msg && <p className="rounded-xl border border-ink/10 bg-paper p-3 font-semibold">{msg}</p>}</div>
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
