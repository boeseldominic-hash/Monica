"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { paypalLink } from "@/lib/paypal";

/**
 * Bezahlen per PayPal.me (privates Konto, ohne API): Knopf öffnet PayPal mit dem Betrag,
 * danach meldet "Ich habe bezahlt" die Zahlung als Chat-Nachricht an Monica bzw. Dominic.
 * Freigeschaltet wird von Hand im Panel (Termin als bezahlt markieren, Zugänge).
 */
export function PayPalPay({ name, amount, note, teacher = "monica", preview = false, compact = false }: {
  name: string;
  amount: number;
  /** Text der Chat-Nachricht nach der Zahlung */
  note: string;
  teacher?: "monica" | "dominic";
  preview?: boolean;
  compact?: boolean;
}) {
  const t = useTranslations("paypal");
  const [step, setStep] = useState<"start" | "opened" | "sent" | "error">("start");
  async function confirm() {
    if (preview) return setStep("sent");
    const res = await fetch("/api/chat", { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ body: note, teacher }) }).catch(() => null);
    setStep(res?.ok ? "sent" : "error");
  }
  const size = compact ? "!py-2 text-sm" : "";
  if (step === "sent") return <p className="rounded-xl bg-mint-soft px-3 py-2 text-sm font-semibold" data-paypal-sent>{t("sent")}</p>;
  return (
    <div className="flex flex-wrap items-center gap-2" data-paypal>
      <a href={paypalLink(name, amount)} target="_blank" rel="noopener noreferrer" onClick={() => setStep("opened")} className={`btn bg-[#ffc439] text-ink ${size}`} data-paypal-link>
        {t("pay", { price: (Math.round(amount * 100) / 100).toString() })}
      </a>
      {step !== "start" && (
        <button type="button" onClick={confirm} className={`btn btn-primary ${size}`} data-paypal-done>
          {t("done")}
        </button>
      )}
      {step === "start" && !compact && <span className="text-xs text-ink-soft">{t("hint")}</span>}
      {step === "error" && <span className="text-sm font-semibold text-coral">{t("error")}</span>}
    </div>
  );
}
