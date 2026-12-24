"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";

type Mode = "password" | "signup" | "link" | "reset";
type State = "idle" | "busy" | "sent" | "error" | "wrong" | "exists" | "short";

/**
 * Anmelden mit E-Mail + Passwort (Standard), Konto anlegen, Passwort vergessen oder Link per E-Mail.
 * Konten aus der Zeit vor den Passwörtern haben noch keins: "Passwort vergessen" legt eins fest.
 */
export function LoginForm({ locale, next: nextPath }: { locale: string; next?: string }) {
  const t = useTranslations("auth");
  const [mode, setMode] = useState<Mode>("password");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [state, setState] = useState<State>("idle");
  const next = nextPath?.startsWith(`/${locale}/`) ? nextPath : `/${locale}/schueler`;
  const callback = (to: string) => `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    const supabase = createClient();
    if ((mode === "password" || mode === "signup") && password.length < 8) return setState("short");
    setState("busy");
    if (mode === "password") {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (!error) return void (window.location.href = next);
      return setState(error.message.toLowerCase().includes("invalid") ? "wrong" : "error");
    }
    if (mode === "signup") {
      const { data, error } = await supabase.auth.signUp({ email, password, options: { emailRedirectTo: callback(next) } });
      if (error) return setState(error.message.toLowerCase().includes("registered") ? "exists" : "error");
      // Ohne Bestätigungspflicht gibt es gleich eine Sitzung; sonst kommt eine Mail
      if (data.session) return void (window.location.href = next);
      // Supabase meldet bei schon vorhandener Adresse keinen Fehler, aber einen Nutzer ohne Identitäten
      if (data.user && data.user.identities?.length === 0) return setState("exists");
      return setState("sent");
    }
    if (mode === "reset") {
      const { error } = await supabase.auth.resetPasswordForEmail(email, { redirectTo: callback(`/${locale}/passwort`) });
      return setState(error ? "error" : "sent");
    }
    const { error } = await supabase.auth.signInWithOtp({ email, options: { emailRedirectTo: callback(next) } });
    setState(error ? "error" : "sent");
  }

  function switchTo(m: Mode) {
    setMode(m);
    setState("idle");
  }

  if (state === "sent") {
    return (
      <div className="mt-6 grid gap-3">
        <p className="rounded-2xl border border-ink/10 bg-mint-soft p-4 font-semibold" data-login-sent>
          {t(mode === "signup" ? "sentSignup" : mode === "reset" ? "sentReset" : "sent")}
        </p>
        <button type="button" className="text-sm font-semibold underline" onClick={() => switchTo("password")}>{t("backToLogin")}</button>
      </div>
    );
  }

  const input = "rounded-xl border border-ink/10 bg-cream px-4 py-3 text-base font-normal outline-none focus:bg-paper";
  const link = "text-sm font-semibold text-ink-soft underline decoration-coral underline-offset-4 hover:text-ink";
  const withPassword = mode === "password" || mode === "signup";
  return (
    <form onSubmit={submit} className="mt-6 grid gap-4" data-login-mode={mode}>
      {(mode === "password" || mode === "signup") && (
        <div className="grid grid-cols-2 gap-1 rounded-full bg-cream p-1" role="tablist">
          {(["password", "signup"] as const).map((m) => (
            <button key={m} type="button" role="tab" aria-selected={mode === m} onClick={() => switchTo(m)} className={`rounded-full px-3 py-2 text-sm font-bold ${mode === m ? "bg-ink text-cream" : "text-ink"}`} data-login-tab={m}>
              {t(m === "password" ? "tabLogin" : "tabSignup")}
            </button>
          ))}
        </div>
      )}
      {mode === "reset" && <p className="text-sm text-ink-soft">{t("resetText")}</p>}
      {mode === "link" && <p className="text-sm text-ink-soft">{t("linkText")}</p>}
      <label className="grid gap-1.5 text-sm font-bold">
        {t("email")}
        <input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={input} autoComplete="email" />
      </label>
      {withPassword && (
        <label className="grid gap-1.5 text-sm font-bold">
          {t("password")}
          <input
            type="password"
            required
            minLength={8}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className={input}
            autoComplete={mode === "signup" ? "new-password" : "current-password"}
            data-login-password
          />
          {mode === "signup" && <span className="text-xs font-normal text-ink-soft">{t("passwordHint")}</span>}
        </label>
      )}
      <button type="submit" disabled={state === "busy"} className="btn btn-primary" data-login-submit>
        {state === "busy" ? t("sending") : t(mode === "password" ? "login" : mode === "signup" ? "signup" : mode === "reset" ? "sendReset" : "send")}
      </button>
      {state === "wrong" && <p className="text-sm font-semibold text-coral" data-login-error>{t("wrong")}</p>}
      {state === "exists" && <p className="text-sm font-semibold text-coral">{t("exists")}</p>}
      {state === "short" && <p className="text-sm font-semibold text-coral">{t("passwordHint")}</p>}
      {state === "error" && <p className="text-sm font-semibold text-coral">{t("error")}</p>}
      <div className="flex flex-wrap justify-between gap-x-4 gap-y-2">
        {mode === "password" && <button type="button" className={link} onClick={() => switchTo("reset")} data-login-forgot>{t("forgot")}</button>}
        {mode !== "link" && <button type="button" className={link} onClick={() => switchTo("link")} data-login-link>{t("useLink")}</button>}
        {(mode === "link" || mode === "reset") && <button type="button" className={link} onClick={() => switchTo("password")}>{t("backToLogin")}</button>}
      </div>
    </form>
  );
}
