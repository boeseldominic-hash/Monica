"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";

export type Profile = { name: string; level: string | null; locale: string };
const KEY = "dcm-profile-v1";
const LEVELS = ["A1", "A2", "B1", "B2", "C1", "C2"];

/** Mein Profil: Name, Niveau und Sprache der Website. */
export function ProfileForm({ preview, initial }: { preview: boolean; initial: Profile }) {
  const t = useTranslations("profile");
  const [p, setP] = useState<Profile>(initial);
  const [msg, setMsg] = useState<string | null>(null);

  useEffect(() => {
    if (!preview) return;
    try {
      setP((x) => ({ ...x, ...JSON.parse(localStorage.getItem(KEY) || "{}") }));
    } catch {}
  }, [preview]);

  async function save() {
    setMsg(null);
    if (preview) {
      localStorage.setItem(KEY, JSON.stringify(p));
      return setMsg(t("saved"));
    }
    const res = await fetch("/api/profil", { method: "PATCH", headers: { "content-type": "application/json" }, body: JSON.stringify(p) });
    setMsg(res.ok ? t("saved") : t("error"));
  }

  const input = "rounded-xl border border-ink/15 bg-cream px-3 py-2 font-normal outline-none focus:bg-paper focus:ring-4 focus:ring-sun";
  return (
    <section className="card bg-paper p-6" data-profile>
      <h2 className="font-display text-2xl font-bold">{t("title")}</h2>
      <p className="mt-1 text-sm text-ink-soft">{t("text")}</p>
      <div className="mt-4 grid gap-4 text-sm font-bold sm:grid-cols-3">
        <label className="grid gap-1">
          {t("name")}
          <input data-p-name value={p.name} maxLength={80} onChange={(e) => setP({ ...p, name: e.target.value })} className={input} />
        </label>
        <label className="grid gap-1">
          {t("level")}
          <select data-p-level value={p.level ?? ""} onChange={(e) => setP({ ...p, level: e.target.value || null })} className={input}>
            <option value="">{t("unknown")}</option>
            {LEVELS.map((l) => (
              <option key={l} value={l}>{l}</option>
            ))}
          </select>
        </label>
        <label className="grid gap-1">
          {t("locale")}
          <select data-p-locale value={p.locale} onChange={(e) => setP({ ...p, locale: e.target.value })} className={input}>
            <option value="es">Español</option>
            <option value="de">Deutsch</option>
            <option value="en">English</option>
          </select>
        </label>
      </div>
      <div className="mt-4 flex flex-wrap items-center gap-3">
        <button type="button" data-p-save data-saved={t("saved")} onClick={save} className="btn btn-primary">{t("save")}</button>
        {msg && <span className="font-semibold" role="status" data-p-msg>{msg}</span>}
      </div>
      <p className="mt-3 text-xs text-ink-soft">{t("levelHint")}</p>
    </section>
  );
}
