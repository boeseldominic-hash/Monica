"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { createClient } from "@/lib/supabase/client";

export function LoginForm({ locale, next: nextPath }: { locale: string; next?: string }) {
  const t = useTranslations("auth");
  const [email, setEmail] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setState("sending");
    const supabase = createClient();
    const next = nextPath?.startsWith(`/${locale}/`) ? nextPath : `/${locale}/schueler`;
    const { error } = await supabase.auth.signInWithOtp({
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(next)}` },
    });
    setState(error ? "error" : "sent");
  }

  if (state === "sent") {
    return <p className="mt-6 rounded-2xl border border-ink/15 bg-mint-soft p-4 font-semibold">{t("sent")}</p>;
  }

  return (
    <form onSubmit={submit} className="mt-6 grid gap-4">
      <label className="grid gap-1.5 text-sm font-bold">
        {t("email")}
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="rounded-xl border border-ink/15 bg-cream px-4 py-3 text-base font-normal outline-none focus:bg-paper"
          autoComplete="email"
        />
      </label>
      <button type="submit" disabled={state === "sending"} className="btn btn-primary">
        {state === "sending" ? t("sending") : t("send")}
      </button>
      {state === "error" && <p className="text-sm font-semibold text-coral">{t("error")}</p>}
    </form>
  );
}
