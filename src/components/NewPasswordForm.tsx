"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";

/** Passwort festlegen oder ändern (angemeldet, z. B. nach dem Link aus "Passwort vergessen"). */
export function NewPasswordForm() {
  const t = useTranslations("newPassword");
  const ta = useTranslations("auth");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "saved" | "error" | "short">("idle");
  async function submit(e: React.FormEvent) {
    e.preventDefault();
    if (password.length < 8) return setState("short");
    setState("busy");
    const { error } = await createClient().auth.updateUser({ password });
    setState(error ? "error" : "saved");
  }
  if (state === "saved") {
    return (
      <div className="mt-6 grid gap-4">
        <p className="rounded-2xl bg-mint-soft p-4 font-semibold" data-password-saved>{t("saved")}</p>
        <Link href="/schueler" className="btn btn-primary justify-self-start">{t("go")}</Link>
      </div>
    );
  }
  return (
    <form onSubmit={submit} className="mt-6 grid gap-4">
      <label className="grid gap-1.5 text-sm font-bold">
        {t("label")}
        <input type="password" required minLength={8} value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="new-password" className="rounded-xl border border-ink/10 bg-cream px-4 py-3 text-base font-normal outline-none focus:bg-paper" />
        <span className="text-xs font-normal text-ink-soft">{ta("passwordHint")}</span>
      </label>
      <button type="submit" disabled={state === "busy"} className="btn btn-primary">{state === "busy" ? ta("sending") : t("save")}</button>
      {state === "short" && <p className="text-sm font-semibold text-coral">{ta("passwordHint")}</p>}
      {state === "error" && <p className="text-sm font-semibold text-coral">{t("error")}</p>}
    </form>
  );
}
