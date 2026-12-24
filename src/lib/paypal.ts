/** PayPal.me-Name aus PAYPAL_ME (z. B. "dominicb"); ohne gültigen Namen gibt es keinen PayPal-Knopf. */
export function paypalMeName(): string | null {
  const raw = (process.env.PAYPAL_ME ?? "").trim().replace(/^https?:\/\/(www\.)?paypal\.me\//i, "").replace(/\/.*$/, "");
  return /^[A-Za-z0-9]{1,20}$/.test(raw) ? raw : null;
}

/** Link auf PayPal.me mit Betrag in USD. */
export const paypalLink = (name: string, amount: number) => `https://paypal.me/${name}/${(Math.round(amount * 100) / 100).toFixed(2)}USD`;
