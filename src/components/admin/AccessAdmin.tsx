"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { GRANT_ITEMS, GRANT_MONTHS, extendUntil, type AccessRow, type GrantItem } from "@/lib/access-grant";

/**
 * Monica: Plattform und Module von Hand freischalten oder entziehen.
 * Das Formular ist immer im HTML und wird nur mit "hidden" umgeschaltet, damit die statische Vorschau es bedienen kann.
 */
export function AccessAdmin({ initial, preview, locale }: { initial: AccessRow[]; preview: boolean; locale: string }) {
  const t = useTranslations("grant");
  const [rows, setRows] = useState(initial);
  const [open, setOpen] = useState<string | null>(null);
  const [picked, setPicked] = useState<GrantItem[]>(["portal"]);
  const [months, setMonths] = useState<number>(1);
  const [busy, setBusy] = useState(false);
  const [flash, setFlash] = useState<{ id: string; ok: boolean } | null>(null);
  const [q, setQ] = useState("");
  const fmt = (iso: string) => new Date(iso).toLocaleDateString(locale, { day: "numeric", month: "short", year: "numeric" });
  const now = Date.now();

  async function send(id: string, body: Record<string, unknown>, local: (u: AccessRow["until"]) => AccessRow["until"]) {
    setBusy(true);
    let until: AccessRow["until"] | null = null;
    if (preview) {
      until = local(rows.find((r) => r.id === id)?.until ?? {});
    } else {
      const res = await fetch("/api/admin/zugang", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ studentId: id, ...body }) }).catch(() => null);
      const j = res ? ((await res.json().catch(() => ({}))) as { ok?: boolean; until?: AccessRow["until"] }) : {};
      if (j.ok) until = j.until ?? {};
    }
    if (until) setRows((rs) => rs.map((r) => (r.id === id ? { ...r, until: until! } : r)));
    setFlash({ id, ok: Boolean(until) });
    setBusy(false);
    return Boolean(until);
  }

  async function grant(id: string) {
    if (!picked.length) return;
    const ok = await send(id, { items: picked, months }, (u) => {
      const n = { ...u };
      for (const it of picked) n[it] = extendUntil(n[it], months);
      return n;
    });
    if (ok) setOpen(null);
  }

  const revoke = (id: string, item: GrantItem) =>
    send(id, { revoke: item }, (u) => {
      const n = { ...u };
      delete n[item];
      return n;
    });

  const needle = q.trim().toLowerCase();
  const shown = needle ? rows.filter((r) => `${r.name} ${r.email ?? ""}`.toLowerCase().includes(needle)) : rows;

  return (
    <div className="grid gap-6" data-grant-admin data-locale={locale}>
      <p className="max-w-3xl text-ink-soft">{t("intro")}</p>
      <input
        type="search"
        value={q}
        onChange={(e) => setQ(e.target.value)}
        placeholder={t("search")}
        data-grant-search
        className="w-full max-w-md rounded-xl border-2 border-ink/15 bg-white px-4 py-2.5"
      />
      {rows.length === 0 ? (
        <p className="card p-5 text-ink-soft">{t("empty")}</p>
      ) : (
        <ul className="grid gap-3">
          {shown.map((r) => (
            <li key={r.id} className="card p-4" data-grant-row={r.id} data-grant-text={`${r.name} ${r.email ?? ""}`.toLowerCase()}>
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div className="min-w-0">
                  <p className="break-words font-semibold">{r.name || r.email || "?"}</p>
                  {r.name && r.email && <p className="break-all text-xs text-ink-soft">{r.email}</p>}
                </div>
                <button type="button" data-grant-open onClick={() => { setOpen(open === r.id ? null : r.id); setFlash(null); }} className="btn btn-light !px-3 !py-1.5 text-sm">
                  {t("grant")}
                </button>
              </div>
              <div className="mt-3 flex flex-wrap gap-2" data-grant-chips data-none={t("none")}>
                {GRANT_ITEMS.filter((it) => r.until[it]).map((it) => {
                  const active = new Date(r.until[it]!).getTime() > now;
                  return (
                    <span key={it} data-grant-chip={it} className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold ${active ? "bg-mint-soft" : "bg-ink/5 text-ink-soft"}`}>
                      {t(`items.${it}`)} · {active ? t("until", { date: fmt(r.until[it]!) }) : t("expired", { date: fmt(r.until[it]!) })}
                      {active && (
                        <button type="button" data-grant-revoke={it} onClick={() => revoke(r.id, it)} disabled={busy} title={t("revoke")} aria-label={`${t("revoke")}: ${t(`items.${it}`)}`} className="-my-1 -mr-2 inline-flex h-8 w-8 items-center justify-center rounded-full text-base leading-none hover:bg-ink/10">
                          ×
                        </button>
                      )}
                    </span>
                  );
                })}
                {!GRANT_ITEMS.some((it) => r.until[it]) && <span className="text-xs text-ink-soft" data-grant-empty>{t("none")}</span>}
              </div>
              <form
                hidden={open !== r.id}
                data-grant-form
                onSubmit={(e) => { e.preventDefault(); grant(r.id); }}
                className="mt-4 grid gap-4 rounded-2xl bg-sun-soft/60 p-4"
              >
                <fieldset>
                  <legend className="text-sm font-bold">{t("what")}</legend>
                  <div className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
                    {GRANT_ITEMS.map((it) => (
                      <label key={it} className="inline-flex items-center gap-2 text-sm">
                        <input
                          type="checkbox"
                          value={it}
                          data-grant-item={it}
                          data-label={t(`items.${it}`)}
                          checked={picked.includes(it)}
                          onChange={(e) => setPicked((p) => (e.target.checked ? [...p, it] : p.filter((x) => x !== it)))}
                        />
                        {t(`items.${it}`)}
                      </label>
                    ))}
                  </div>
                  <p className="mt-2 text-xs text-ink-soft">{t("moduleHint")}</p>
                </fieldset>
                <label className="grid max-w-xs gap-1.5 text-sm font-bold">
                  {t("duration")}
                  <select value={months} onChange={(e) => setMonths(Number(e.target.value))} data-grant-months className="rounded-xl border-2 border-ink/15 bg-white px-3 py-2 font-normal">
                    {GRANT_MONTHS.map((m) => (
                      <option key={m} value={m}>{t("months", { n: m })}</option>
                    ))}
                  </select>
                  <span className="text-xs font-normal text-ink-soft">{t("extendHint")}</span>
                </label>
                <div className="flex flex-wrap gap-2">
                  <button type="submit" disabled={busy || !picked.length} data-grant-save className="btn btn-primary !py-2 text-sm">{t("save")}</button>
                  <button type="button" onClick={() => setOpen(null)} data-grant-cancel className="btn btn-light !py-2 text-sm">{t("cancel")}</button>
                </div>
              </form>
              {flash?.id === r.id && (
                <p className={`mt-3 text-sm font-semibold ${flash.ok ? "text-ink" : "text-coral"}`} role="status">{flash.ok ? t("saved") : t("error")}</p>
              )}
            </li>
          ))}
        </ul>
      )}
      <p className="hidden" data-grant-strings data-until={t("until", { date: "{date}" })} data-saved={t("saved")} data-revoke={t("revoke")} />
    </div>
  );
}
