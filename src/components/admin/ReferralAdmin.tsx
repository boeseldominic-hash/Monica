"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";

export type ReferralRow = {
  referredId: string;
  referred: string;
  referrer: string;
  status: "pending" | "rewarded" | "void";
  voidReason: string | null;
  createdAt: string;
  rewardedAt: string | null;
};

const BADGE: Record<ReferralRow["status"], string> = { pending: "bg-sky-soft", rewarded: "bg-mint-soft", void: "bg-coral-soft" };

/** Monica: alle Empfehlungen, Belohnung zurücknehmen. */
export function ReferralAdmin({ initial, preview, locale }: { initial: ReferralRow[]; preview: boolean; locale: string }) {
  const t = useTranslations("referral.admin");
  const [rows, setRows] = useState(initial);
  const [busy, setBusy] = useState<string | null>(null);
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });

  async function voidIt(id: string) {
    setBusy(id);
    let ok = preview;
    if (!preview) {
      const res = await fetch("/api/admin/empfehlung", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ referredId: id, reason: "manual" }) }).catch(() => null);
      ok = Boolean(res && ((await res.json().catch(() => ({}))) as { ok?: boolean }).ok);
    }
    if (ok) setRows((r) => r.map((x) => (x.referredId === id ? { ...x, status: "void", voidReason: "manual" } : x)));
    setBusy(null);
  }

  const rewarded = rows.filter((r) => r.status === "rewarded").length;
  return (
    <div className="grid gap-6" data-referral-admin>
      <p className="max-w-3xl text-ink-soft">{t("intro")}</p>
      <dl className="grid max-w-xl grid-cols-3 gap-3 text-center">
        <div className="card p-3"><dt className="text-xs text-ink-soft">{t("total")}</dt><dd className="font-display text-2xl font-bold">{rows.length}</dd></div>
        <div className="card p-3"><dt className="text-xs text-ink-soft">{t("rewardedCount")}</dt><dd className="font-display text-2xl font-bold">{rewarded}</dd></div>
        <div className="card p-3"><dt className="text-xs text-ink-soft">{t("cost")}</dt><dd className="font-display text-2xl font-bold">{rewarded * 25} USD</dd></div>
      </dl>
      {rows.length === 0 ? (
        <p className="card p-5 text-ink-soft">{t("empty")}</p>
      ) : (
        <div className="card overflow-x-auto p-0">
          <table className="w-full min-w-[640px] text-left text-sm">
            <thead className="border-b border-ink/10 text-xs uppercase tracking-wider text-ink-soft">
              <tr>
                <th className="p-3">{t("referred")}</th>
                <th className="p-3">{t("referrer")}</th>
                <th className="p-3">{t("since")}</th>
                <th className="p-3">{t("status")}</th>
                <th className="p-3" />
              </tr>
            </thead>
            <tbody>
              {rows.map((r) => (
                <tr key={r.referredId} className="border-b border-ink/5 last:border-0" data-ref-row={r.status}>
                  <td className="p-3 font-semibold">{r.referred}</td>
                  <td className="p-3">{r.referrer}</td>
                  <td className="p-3 text-ink-soft">{fmt(r.createdAt)}</td>
                  <td className="p-3">
                    <span data-ref-badge data-void-label={t("statuses.void")} data-void-reason={t("reasons.manual")} className={`rounded-full px-2.5 py-0.5 text-xs font-bold ${BADGE[r.status]}`}>{t(`statuses.${r.status}`)}</span>
                    {r.status === "rewarded" && r.rewardedAt && <span className="ml-2 text-xs text-ink-soft">{fmt(r.rewardedAt)}</span>}
                    {r.status === "void" && r.voidReason && <span className="ml-2 text-xs text-ink-soft">{t(`reasons.${r.voidReason}` as "reasons.manual")}</span>}
                  </td>
                  <td className="p-3 text-right">
                    {r.status !== "void" && (
                      <button type="button" data-ref-void onClick={() => voidIt(r.referredId)} disabled={busy === r.referredId} className="btn btn-light min-h-9 !px-3 !py-1 text-xs">
                        {r.status === "rewarded" ? t("voidReward") : t("void")}
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
