"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import {
  LESSON_PRODUCTS,
  PLATFORM_PRODUCTS,
  PRODUCTS,
  PREVIEW_STUDENT,
  fmtPrice,
  isActive,
  loadPreviewPricing,
  priceFor,
  savePreviewPricing,
  type Discount,
  type PricingState,
  type Product,
} from "@/lib/pricing";

type Student = { id: string; name: string };

const input = "rounded-xl border border-ink/10 bg-cream px-3 py-2 font-normal outline-none focus:bg-paper focus:ring-4 focus:ring-sun";

/** Monica: Grundpreise ändern, Rabatte für alle oder einzelne Schüler anlegen und löschen. */
export function PricingBoard({ initial, students, preview, locale }: { initial: PricingState; students: Student[]; preview: boolean; locale: string }) {
  const t = useTranslations("pricingAdmin");
  const [state, setState] = useState<PricingState>(initial);
  const [draft, setDraft] = useState<Record<Product, string>>(() => toDraft(initial));
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState(false);
  const [form, setForm] = useState({ studentId: "", percent: "10", products: [...PRODUCTS] as Product[], validUntil: "", note: "" });
  const list = preview ? [{ id: PREVIEW_STUDENT, name: t("youPreview") }, ...students] : students;

  useEffect(() => {
    if (!preview) return;
    const s = loadPreviewPricing(initial);
    setState(s);
    setDraft(toDraft(s));
  }, [preview, initial]);

  const store = (s: PricingState) => {
    setState(s);
    if (preview) savePreviewPricing(s);
  };

  async function savePrices() {
    setError(false);
    const prices = { ...state.prices };
    for (const p of PRODUCTS) {
      const v = Number(draft[p].replace(",", "."));
      if (!Number.isFinite(v) || v < 0) return setError(true);
      prices[p] = Math.round(v * 100) / 100;
    }
    if (!preview) {
      const res = await fetch("/api/admin/preise", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ prices }) });
      if (!res.ok) return setError(true);
    }
    store({ ...state, prices });
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  }

  async function addDiscount() {
    setError(false);
    const percent = Math.round(Number(form.percent));
    if (!(percent >= 1 && percent <= 100) || !form.products.length) return setError(true);
    const d: Omit<Discount, "id"> = {
      studentId: form.studentId || null,
      studentName: list.find((s) => s.id === form.studentId)?.name ?? null,
      percent,
      products: form.products,
      validUntil: form.validUntil || null,
      note: form.note.trim() || null,
    };
    let id = `d-${Date.now()}`;
    if (!preview) {
      const res = await fetch("/api/admin/preise", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ discount: d }) });
      const data = (await res.json().catch(() => ({}))) as { id?: string };
      if (!res.ok || !data.id) return setError(true);
      id = data.id;
    }
    store({ ...state, discounts: [{ id, ...d }, ...state.discounts] });
    setForm({ ...form, percent: "10", validUntil: "", note: "" });
  }

  async function remove(id: string) {
    if (!preview) {
      const res = await fetch("/api/admin/preise", { method: "DELETE", headers: { "content-type": "application/json" }, body: JSON.stringify({ id }) });
      if (!res.ok) return setError(true);
    }
    store({ ...state, discounts: state.discounts.filter((d) => d.id !== id) });
  }

  const toggle = (p: Product) =>
    setForm({ ...form, products: form.products.includes(p) ? form.products.filter((x) => x !== p) : PRODUCTS.filter((x) => x === p || form.products.includes(x)) });
  const fmtDate = (d: string) => new Intl.DateTimeFormat(locale, { day: "numeric", month: "long", year: "numeric", timeZone: "UTC" }).format(new Date(`${d}T12:00:00Z`));
  const today = new Date().toISOString().slice(0, 10);

  return (
    <div className="grid min-w-0 gap-8" data-pricing>
      {preview && <p className="rounded-2xl border-2 border-dashed border-ink/40 bg-paper p-3 text-sm text-ink-soft">{t("previewNote")}</p>}
      <p className="max-w-2xl text-ink-soft">{t("intro")}</p>
      {error && <p className="rounded-xl bg-coral-soft p-3 text-sm font-bold" role="alert">{t("error")}</p>}

      <section className="card bg-paper p-6">
        <h2 className="font-display text-xl font-bold">{t("basePrices")}</h2>
        {GROUPS.map(([g, list]) => (
          <div key={g} className="mt-5">
            <h3 className="text-sm font-bold uppercase tracking-widest text-ink-soft">{t(`groups.${g}`)}</h3>
            {g === "platform" && <p className="mt-1 text-sm text-ink-soft">{t("platformNote")}</p>}
            <div className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {list.map((p) => (
                <label key={p} className="grid gap-1 text-sm font-bold">
                  {t(`products.${p}`)}
                  <input type="number" min={0} step={0.5} inputMode="decimal" data-price={p} value={draft[p]} onChange={(e) => setDraft({ ...draft, [p]: e.target.value })} className={input} />
                </label>
              ))}
            </div>
          </div>
        ))}
        <div className="mt-5 flex items-center gap-3">
          <button type="button" data-price-save onClick={savePrices} className="btn btn-primary">{t("save")}</button>
          {saved && <span className="text-sm font-bold text-mint" data-price-saved>✓ {t("saved")}</span>}
        </div>
      </section>

      <section className="card bg-paper p-6">
        <h2 className="font-display text-xl font-bold">{t("now")}</h2>
        {GROUPS.map(([g, list]) => (
          <div key={g} className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6">
            {list.map((p) => {
              const x = priceFor(state, p, null);
              return (
                <div key={p} className="rounded-xl border border-ink/10 bg-cream p-3" data-now={p}>
                  <p className="text-xs font-bold text-ink-soft">{t(`products.${p}`)}</p>
                  <p className="mt-1 font-display text-2xl font-bold">
                    {fmtPrice(x.final)} <span className="text-sm">USD</span>
                  </p>
                  {x.percent > 0 && (
                    <p className="text-xs font-bold text-coral">
                      <s className="text-ink-soft">{fmtPrice(x.base)} USD</s> · −{x.percent} %
                    </p>
                  )}
                </div>
              );
            })}
          </div>
        ))}
      </section>

      <section className="card bg-paper p-6">
        <h2 className="font-display text-xl font-bold">{t("newDiscount")}</h2>
        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <label className="grid gap-1 text-sm font-bold">
            {t("for")}
            <select data-disc-student value={form.studentId} onChange={(e) => setForm({ ...form, studentId: e.target.value })} className={input}>
              <option value="">{t("everyone")}</option>
              {list.map((s) => (
                <option key={s.id} value={s.id}>{s.name}</option>
              ))}
            </select>
          </label>
          <label className="grid gap-1 text-sm font-bold">
            {t("percent")}
            <input type="number" min={1} max={100} data-disc-percent value={form.percent} onChange={(e) => setForm({ ...form, percent: e.target.value })} className={input} />
          </label>
          <label className="grid gap-1 text-sm font-bold">
            {t("until")}
            <input type="date" min={today} data-disc-until value={form.validUntil} onChange={(e) => setForm({ ...form, validUntil: e.target.value })} className={input} />
          </label>
          <label className="grid gap-1 text-sm font-bold">
            {t("note")}
            <input type="text" maxLength={200} data-disc-note placeholder={t("notePh")} value={form.note} onChange={(e) => setForm({ ...form, note: e.target.value })} className={input} />
          </label>
        </div>
        <fieldset className="mt-4">
          <legend className="text-sm font-bold">{t("appliesTo")}</legend>
          {GROUPS.map(([g, list]) => (
            <div key={g} className="mt-2 flex flex-wrap gap-x-5 gap-y-2">
              {list.map((p) => (
                <label key={p} className="inline-flex items-center gap-1.5 text-sm">
                  <input type="checkbox" data-disc-product={p} checked={form.products.includes(p)} onChange={() => toggle(p)} className="h-5 w-5 accent-coral" />
                  {t(`products.${p}`)}
                </label>
              ))}
            </div>
          ))}
        </fieldset>
        <button type="button" data-disc-add onClick={addDiscount} className="btn btn-primary mt-5">{t("add")}</button>
      </section>

      <section>
        <h2 className="font-display text-xl font-bold">{t("discounts")}</h2>
        <p className="mt-1 text-sm text-ink-soft">{t("higherWins")}</p>
        {state.discounts.length === 0 ? (
          <p className="mt-4 text-ink-soft" data-disc-none>{t("none")}</p>
        ) : (
          <ul className="mt-4 grid gap-3" data-disc-list>
            {state.discounts.map((d) => {
              const active = isActive(d, today);
              return (
                <li key={d.id} className={`card flex flex-wrap items-center justify-between gap-3 bg-paper p-4 ${active ? "" : "opacity-60"}`} data-disc={d.id}>
                  <div className="min-w-0">
                    <p className="font-display text-lg font-bold">
                      −{d.percent} % · {d.studentId ? t("forStudent", { name: d.studentName || "?" }) : t("forAll")}
                    </p>
                    <p className="text-sm text-ink-soft">
                      {d.products.map((p) => t(`products.${p}`)).join(", ")} · {d.validUntil ? t("untilLabel", { date: fmtDate(d.validUntil) }) : t("forever")}
                      {!active && <b className="text-coral"> · {t("expired")}</b>}
                      {d.note ? ` · ${d.note}` : ""}
                    </p>
                  </div>
                  <button type="button" data-disc-delete onClick={() => remove(d.id)} className="btn btn-light !py-1.5 text-sm">{t("delete")}</button>
                </li>
              );
            })}
          </ul>
        )}
      </section>
    </div>
  );
}

const GROUPS = [["lessons", LESSON_PRODUCTS], ["platform", PLATFORM_PRODUCTS]] as const;

const toDraft = (s: PricingState) => Object.fromEntries(PRODUCTS.map((p) => [p, String(s.prices[p])])) as Record<Product, string>;
