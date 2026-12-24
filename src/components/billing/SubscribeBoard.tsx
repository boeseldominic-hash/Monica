"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { MODULE_PRODUCTS, PREVIEW_STUDENT, fmtPrice, loadPreviewPricing, type PricingState } from "@/lib/pricing";
import { quote, type ModuleProduct, type Plan } from "@/lib/subscription";
import { MODULES_FOR_SALE } from "@/config/site";
import { PayPalPay } from "./PayPalPay";

export type ActiveSub = { status: string; products: string[]; periodEnd: string | null; cancelAtPeriodEnd: boolean; interval: string | null; amount: number | null };

/** Abo zusammenstellen (Plattform Monat/Jahr + Module) und zu Stripe weiterleiten; aktives Abo verwalten. */
export function SubscribeBoard({
  locale,
  preview,
  loggedIn,
  pricing: serverPricing,
  studentId,
  active,
  packUntil,
  paid,
  canStripe = true,
  paypalMe = null,
}: {
  locale: string;
  preview: boolean;
  loggedIn: boolean;
  pricing: PricingState;
  studentId: string | null;
  active: ActiveSub | null;
  packUntil: string | null;
  paid: boolean;
  /** Stripe eingerichtet: Knopf "Abo starten" */
  canStripe?: boolean;
  /** PayPal.me-Name: Bezahlen per PayPal, Freischaltung von Hand */
  paypalMe?: string | null;
}) {
  const t = useTranslations("subscription");
  const tp = useTranslations("paypal");
  const [pricing, setPricing] = useState(serverPricing);
  const [plan, setPlan] = useState<Plan>("month");
  const [mods, setMods] = useState<ModuleProduct[]>([]);
  const [msg, setMsg] = useState<string | null>(paid ? t("paidThanks") : null);
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    if (preview) setPricing(loadPreviewPricing(serverPricing));
  }, [preview, serverPricing]);

  const who = preview ? PREVIEW_STUDENT : studentId;
  const q = quote(pricing, plan, mods, who);
  const per = plan === "year" ? t("perYear") : t("perMonth");
  const fmtDate = (iso: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric" }).format(new Date(iso));

  async function go(path: string, body: object) {
    if (preview) return setMsg(t("previewDone"));
    setBusy(true);
    const res = await fetch(path, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ ...body, locale }) });
    const data = (await res.json().catch(() => ({}))) as { url?: string; error?: string };
    if (data.url) return (location.href = data.url);
    setBusy(false);
    setMsg(data.error === "has_subscription" ? t("hasSub") : t("error"));
  }

  if (active) {
    return (
      <div className="grid gap-6" data-sub-active>
        {msg && <p className="rounded-xl border border-ink/10 bg-mint-soft p-3 font-semibold" role="status">{msg}</p>}
        <section className="card bg-mint-soft p-6">
          <h2 className="font-display text-2xl font-bold">{t("active")}</h2>
          <p className="mt-2">
            {t("includes")}: <b>{active.products.map((p) => t(`products.${p}`)).join(", ")}</b>
            {active.amount != null && ` · ${fmtPrice(active.amount)} USD${active.interval === "year" ? t("perYear") : t("perMonth")}`}
          </p>
          {active.periodEnd && <p className="mt-1 text-ink-soft">{active.cancelAtPeriodEnd ? t("ends", { date: fmtDate(active.periodEnd) }) : t("renews", { date: fmtDate(active.periodEnd) })}</p>}
          <button type="button" disabled={busy} onClick={() => go("/api/zahlung/portal", {})} className="btn btn-primary mt-5" data-sub-manage>
            {t("manage")}
          </button>
          <p className="mt-2 text-sm text-ink-soft">{t("manageHint")}</p>
        </section>
      </div>
    );
  }

  return (
    <div className="grid gap-6" data-sub>
      {preview && <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">{t("previewNote")}</p>}
      {packUntil && <p className="rounded-xl bg-sun-soft p-3 font-semibold">{t("packIncluded", { date: fmtDate(packUntil) })}</p>}
      {msg && <p className="rounded-xl border border-ink/10 bg-paper p-3 font-semibold" role="status" data-sub-msg>{msg}</p>}

      <section className="card bg-paper p-6">
        <h2 className="font-display text-xl font-bold">{t("plan")}</h2>
        <div className="mt-3 flex flex-wrap gap-2">
          {(["month", "year"] as const).map((p) => (
            <button key={p} type="button" data-plan={p} aria-pressed={plan === p} onClick={() => setPlan(p)} className={`btn !py-2 ${plan === p ? "btn-primary" : "btn-light"}`}>
              {t(p)}
            </button>
          ))}
        </div>

        {MODULES_FOR_SALE && (<>
        <h2 className="mt-6 font-display text-xl font-bold">{t("modules")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("goetheHint")}</p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          {MODULE_PRODUCTS.map((m) => {
            const line = quote(pricing, plan, [m], who).lines[1];
            return (
              <label key={m} className={`flex items-center justify-between gap-3 rounded-2xl border-2 p-3 ${mods.includes(m) ? "border-ink bg-sun-soft" : "border-ink/10"}`}>
                <span className="inline-flex items-center gap-2 font-semibold">
                  <input type="checkbox" data-sub-module={m} checked={mods.includes(m)} onChange={() => setMods(mods.includes(m) ? mods.filter((x) => x !== m) : [...mods, m])} className="h-5 w-5 accent-coral" />
                  {t(`products.${m}`)}
                </span>
                <span className="shrink-0 whitespace-nowrap text-sm font-bold">
                  +{fmtPrice(line.final)} USD{per}
                  {line.percent > 0 && <s className="ml-1 text-ink-soft">{fmtPrice(line.base)}</s>}
                </span>
              </label>
            );
          })}
        </div>
        {plan === "year" && <p className="mt-2 text-sm text-ink-soft">{t("moduleYearNote")}</p>}
        </>)}

        <div className="mt-6 flex flex-wrap items-end justify-between gap-4 border-t border-ink/10 pt-5">
          <div>
            <p className="text-sm font-bold uppercase tracking-widest text-ink-soft">{t("total")}</p>
            <p className="font-display text-4xl font-bold" data-sub-total>
              {fmtPrice(q.total)} <span className="text-lg">USD{per}</span>
            </p>
            {q.totalBase > q.total && <p className="text-sm font-bold text-coral"><s className="text-ink-soft">{fmtPrice(q.totalBase)} USD</s></p>}
          </div>
          {loggedIn || preview ? (
            <div className="flex flex-col items-end gap-2">
              {(canStripe || preview) && (
                <button type="button" disabled={busy} onClick={() => go("/api/zahlung/abo", { plan, modules: mods })} className="btn btn-primary" data-sub-start>
                  {t("start")}
                </button>
              )}
              {paypalMe && (
                <PayPalPay
                  name={paypalMe}
                  amount={q.total}
                  preview={preview}
                  note={tp("noteSub", { price: String(q.total), items: [t(`products.${plan === "year" ? "portalYear" : "portal"}`), ...mods.map((m) => t(`products.${m}`))].join(", ") })}
                />
              )}
            </div>
          ) : (
            <div className="text-right">
              <p className="text-sm text-ink-soft">{t("login")}</p>
              <Link href="/login" className="btn btn-primary mt-2">{t("loginBtn")}</Link>
            </div>
          )}
        </div>
        <p className="mt-3 text-xs text-ink-soft">{t("secure")}</p>
        {paypalMe && <p className="mt-1 text-xs text-ink-soft" data-paypal-subhint>{tp("subHint")}</p>}
      </section>
    </div>
  );
}
