import "server-only";

/**
 * E-Mail über Resend (https://resend.com) verschicken, ohne Zusatzpaket.
 * Ohne RESEND_API_KEY wird nichts verschickt (Vorschau, lokale Entwicklung); Fehler werfen nie,
 * damit eine Buchung nicht an einer E-Mail scheitert.
 */
export type Mail = { to: string; subject: string; html: string; text: string; replyTo?: string };

export const isEmailConfigured = Boolean(process.env.RESEND_API_KEY);

export async function sendEmail(mail: Mail): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || "Deutsch con Monica <hola@deutschconmonica.com>";
  if (!key) {
    if (process.env.NODE_ENV !== "production") console.info(`[E-Mail, nicht verschickt] an ${mail.to}: ${mail.subject}`);
    return false;
  }
  try {
    const res = await fetch("https://api.resend.com/emails", {
      method: "POST",
      headers: { authorization: `Bearer ${key}`, "content-type": "application/json" },
      body: JSON.stringify({ from, to: [mail.to], subject: mail.subject, html: mail.html, text: mail.text, ...(mail.replyTo ? { reply_to: mail.replyTo } : {}) }),
    });
    if (!res.ok) console.error("[E-Mail] Resend-Fehler", res.status, await res.text().catch(() => ""));
    return res.ok;
  } catch (e) {
    console.error("[E-Mail] Versand fehlgeschlagen", e);
    return false;
  }
}
