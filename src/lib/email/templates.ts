/**
 * E-Mail-Vorlagen in ES/DE/EN. Schlicht gehalten (Tabellen-Layout, Inline-Stile), damit sie in allen Mailprogrammen gut aussehen.
 */
export type Locale = "es" | "de" | "en";
export const asLocale = (l: string | null | undefined): Locale => (l === "de" || l === "en" ? l : "es");

const SITE = () => (process.env.NEXT_PUBLIC_SITE_URL || "https://deutschconmonica.com").replace(/\/$/, "");
export const siteLink = (locale: Locale, path: string) => `${SITE()}/${locale}${path}`;

const esc = (s: string) => s.replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]!);

const KIND: Record<Locale, Record<string, string>> = {
  es: { trial: "Clase de prueba (30 min)", lesson: "Clase con Monica (60 min)", native: "Práctica oral con Dominic (60 min)" },
  de: { trial: "Probestunde (30 Min.)", lesson: "Stunde mit Monica (60 Min.)", native: "Sprechpraxis mit Dominic (60 Min.)" },
  en: { trial: "Trial lesson (30 min)", lesson: "Lesson with Monica (60 min)", native: "Speaking practice with Dominic (60 min)" },
};
export const kindName = (l: Locale, kind: string) => KIND[l][kind] ?? kind;

export function when(l: Locale, iso: string, timeZone: string) {
  const tag = l === "es" ? "es-MX" : l === "de" ? "de-DE" : "en-US";
  const d = new Intl.DateTimeFormat(tag, { weekday: "long", day: "numeric", month: "long", hour: "2-digit", minute: "2-digit", timeZone }).format(new Date(iso));
  return `${d} (${timeZone.replace(/_/g, " ")})`;
}

const FOOT: Record<Locale, string> = {
  es: "Recibes este correo porque tienes una cuenta en Deutsch con Monica.",
  de: "Du bekommst diese E-Mail, weil du ein Konto bei Deutsch con Monica hast.",
  en: "You're receiving this email because you have an account with Deutsch con Monica.",
};

/** Rahmen: Überschrift, Absätze, optional ein Knopf. */
function layout(l: Locale, title: string, lines: string[], button?: { label: string; href: string }) {
  const html = `<!doctype html><html><body style="margin:0;background:#f6f3ee;font-family:Arial,Helvetica,sans-serif;color:#1c1b3a">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0"><tr><td align="center" style="padding:32px 16px">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:560px;background:#ffffff;border-radius:20px;border:2px solid #1c1b3a">
<tr><td style="padding:28px 32px 8px;font-size:15px;font-weight:bold;color:#f26b5b">Deutsch con Monica</td></tr>
<tr><td style="padding:0 32px;font-size:24px;font-weight:bold;line-height:1.3">${esc(title)}</td></tr>
${lines.map((p) => `<tr><td style="padding:14px 32px 0;font-size:16px;line-height:1.55">${p}</td></tr>`).join("")}
${button ? `<tr><td style="padding:24px 32px 4px"><a href="${esc(button.href)}" style="display:inline-block;background:#1c1b3a;color:#ffffff;text-decoration:none;font-weight:bold;padding:12px 22px;border-radius:999px">${esc(button.label)}</a></td></tr>` : ""}
<tr><td style="padding:28px 32px 28px;font-size:12px;color:#6b6a85">${esc(FOOT[l])}</td></tr>
</table></td></tr></table></body></html>`;
  const strip = (s: string) => s.replace(/<br\s*\/?>/g, "\n").replace(/<[^>]+>/g, "").replace(/&amp;/g, "&").replace(/&lt;/g, "<").replace(/&gt;/g, ">").replace(/&quot;/g, '"');
  const text = [title, "", ...lines.map(strip), ...(button ? ["", `${button.label}: ${button.href}`] : []), "", "—", FOOT[l]].join("\n");
  return { html, text };
}

const b = (s: string) => `<b>${esc(s)}</b>`;
const quote = (s: string) => `<span style="display:block;border-left:4px solid #ffd166;padding:6px 12px;background:#fff8e6;border-radius:6px;white-space:pre-wrap">${esc(s)}</span>`;

// ── An Monica/Dominic: neue Anfrage ──
export function bookingRequested(l: Locale, o: { student: string; kind: string; startsAt: string[]; tz: string; note: string | null; packSize?: number | null }) {
  const T = {
    es: { s: `Nueva solicitud: ${o.student}`, t: "Tienes una nueva solicitud de clase", who: "Alumno", n: "Nota", pack: `Paquete de ${o.packSize} clases`, btn: "Ver y confirmar" },
    de: { s: `Neue Anfrage: ${o.student}`, t: "Du hast eine neue Buchungsanfrage", who: "Schüler", n: "Notiz", pack: `${o.packSize}er-Paket`, btn: "Ansehen und bestätigen" },
    en: { s: `New request: ${o.student}`, t: "You have a new booking request", who: "Student", n: "Note", pack: `${o.packSize}-lesson pack`, btn: "View and confirm" },
  }[l];
  const lines = [
    `${T.who}: ${b(o.student)}`,
    `${b(o.packSize ? T.pack : kindName(l, o.kind))}<br>${o.startsAt.map((s) => esc(when(l, s, o.tz))).join("<br>")}`,
    ...(o.note ? [`${T.n}:<br>${quote(o.note)}`] : []),
  ];
  return { subject: T.s, ...layout(l, T.t, lines, { label: T.btn, href: siteLink(l, "/admin") }) };
}

// ── An den Schüler: bestätigt / abgelehnt / abgesagt ──
export function bookingStatus(l: Locale, o: { status: "confirmed" | "declined" | "cancelled"; kind: string; startsAt: string; tz: string; meetLink: string | null; teacher: string; payNow: boolean }) {
  const T = {
    es: {
      confirmed: [`¡Tu clase está confirmada!`, `${o.teacher} confirmó tu clase.`],
      declined: [`Tu solicitud no pudo confirmarse`, `Lo siento, ${o.teacher} no puede dar la clase a esa hora. Elige otra hora, por favor.`],
      cancelled: [`Tu clase fue cancelada`, `${o.teacher} tuvo que cancelar esta clase. Si usaste saldo de un paquete, ya lo tienes de vuelta.`],
      meet: "Enlace de Google Meet", pay: "Puedes pagar la clase ahora en línea.", btnPay: "Pagar ahora", btn: "Mis citas", rebook: "Elegir otra hora",
    },
    de: {
      confirmed: [`Deine Stunde ist bestätigt!`, `${o.teacher} hat deine Stunde bestätigt.`],
      declined: [`Deine Anfrage konnte nicht bestätigt werden`, `Leider kann ${o.teacher} zu dieser Zeit nicht. Bitte wähle eine andere Zeit.`],
      cancelled: [`Deine Stunde wurde abgesagt`, `${o.teacher} musste diese Stunde absagen. Hast du Paket-Guthaben genutzt, ist es wieder da.`],
      meet: "Google-Meet-Link", pay: "Du kannst die Stunde jetzt online bezahlen.", btnPay: "Jetzt bezahlen", btn: "Meine Termine", rebook: "Andere Zeit wählen",
    },
    en: {
      confirmed: [`Your session is confirmed!`, `${o.teacher} confirmed your session.`],
      declined: [`Your request couldn't be confirmed`, `Sorry, ${o.teacher} isn't available at that time. Please choose another time.`],
      cancelled: [`Your session was cancelled`, `${o.teacher} had to cancel this lesson. If you used pack credit, it has been returned.`],
      meet: "Google Meet link", pay: "You can pay for the lesson online now.", btnPay: "Pay now", btn: "My lessons", rebook: "Choose another time",
    },
  }[l];
  const [title, intro] = T[o.status];
  const lines = [esc(intro), `${b(kindName(l, o.kind))}<br>${esc(when(l, o.startsAt, o.tz))}`];
  if (o.status === "confirmed" && o.meetLink) lines.push(`${T.meet}: <a href="${esc(o.meetLink)}">${esc(o.meetLink)}</a>`);
  if (o.status === "confirmed" && o.payNow) lines.push(esc(T.pay));
  const button =
    o.status === "declined" ? { label: T.rebook, href: siteLink(l, `/buchen?art=${o.kind}`) }
    : o.status === "confirmed" && o.payNow ? { label: T.btnPay, href: siteLink(l, "/schueler") }
    : { label: T.btn, href: siteLink(l, "/schueler") };
  return { subject: title, ...layout(l, title, lines, button) };
}

// ── An Monica/Dominic: Schüler hat abgesagt ──
export function studentCancelled(l: Locale, o: { student: string; kind: string; startsAt: string; tz: string }) {
  const T = {
    es: { s: `${o.student} canceló una clase`, t: "Una clase fue cancelada", btn: "Ver citas" },
    de: { s: `${o.student} hat eine Stunde abgesagt`, t: "Eine Stunde wurde abgesagt", btn: "Termine ansehen" },
    en: { s: `${o.student} cancelled a lesson`, t: "A lesson was cancelled", btn: "View bookings" },
  }[l];
  return { subject: T.s, ...layout(l, T.t, [`${b(o.student)}`, `${b(kindName(l, o.kind))}<br>${esc(when(l, o.startsAt, o.tz))}`], { label: T.btn, href: siteLink(l, "/admin") }) };
}

// ── Erinnerung 24 h vorher ──
export function reminder(l: Locale, o: { kind: string; startsAt: string; tz: string; meetLink: string | null; withName: string; toTeacher: boolean }) {
  const T = {
    es: { s: "Recordatorio: tu clase es mañana", t: o.toTeacher ? `Mañana: clase con ${o.withName}` : `¡Mañana tienes clase con ${o.withName}!`, meet: "Enlace de Google Meet", tip: "Ten a mano papel y bolígrafo. ¡Hasta mañana!", btn: o.toTeacher ? "Ver citas" : "Mis citas" },
    de: { s: "Erinnerung: deine Stunde ist morgen", t: o.toTeacher ? `Morgen: Stunde mit ${o.withName}` : `Morgen hast du Unterricht mit ${o.withName}!`, meet: "Google-Meet-Link", tip: "Halte Stift und Papier bereit. Bis morgen!", btn: o.toTeacher ? "Termine ansehen" : "Meine Termine" },
    en: { s: "Reminder: your session is tomorrow", t: o.toTeacher ? `Tomorrow: lesson with ${o.withName}` : `You have a lesson with ${o.withName} tomorrow!`, meet: "Google Meet link", tip: "Have pen and paper ready. See you tomorrow!", btn: o.toTeacher ? "View bookings" : "My lessons" },
  }[l];
  const lines = [`${b(kindName(l, o.kind))}<br>${esc(when(l, o.startsAt, o.tz))}`];
  if (o.meetLink) lines.push(`${T.meet}: <a href="${esc(o.meetLink)}">${esc(o.meetLink)}</a>`);
  if (!o.toTeacher) lines.push(esc(T.tip));
  return { subject: T.s, ...layout(l, T.t, lines, { label: T.btn, href: siteLink(l, o.toTeacher ? "/admin" : "/schueler") }) };
}

// ── Neue Nachricht im Chat ──
export function newMessage(l: Locale, o: { from: string; body: string; toAdmin: boolean; studentId?: string; teacher?: "monica" | "dominic" }) {
  const T = {
    es: { s: `Nuevo mensaje de ${o.from}`, t: `${o.from} te escribió`, btn: "Responder" },
    de: { s: `Neue Nachricht von ${o.from}`, t: `${o.from} hat dir geschrieben`, btn: "Antworten" },
    en: { s: `New message from ${o.from}`, t: `${o.from} wrote to you`, btn: "Reply" },
  }[l];
  const preview = o.body.length > 600 ? `${o.body.slice(0, 600)}…` : o.body;
  const dom = o.teacher === "dominic";
  const href = siteLink(l, o.toAdmin ? `/admin/nachrichten${o.studentId ? `?s=${o.studentId}${dom ? "&t=dominic" : ""}` : ""}` : `/nachrichten${dom ? "?mit=dominic" : ""}`);
  return { subject: T.s, ...layout(l, T.t, [quote(preview)], { label: T.btn, href }) };
}

// ── Zahlung eingegangen (an Monica) ──
export function paymentReceived(l: Locale, o: { student: string; what: string; amount: number }) {
  const T = {
    es: { s: `Pago recibido: ${o.amount} USD`, t: "Recibiste un pago", btn: "Ver resumen" },
    de: { s: `Zahlung erhalten: ${o.amount} USD`, t: "Du hast eine Zahlung erhalten", btn: "Übersicht ansehen" },
    en: { s: `Payment received: ${o.amount} USD`, t: "You received a payment", btn: "View overview" },
  }[l];
  return { subject: T.s, ...layout(l, T.t, [`${b(o.student)}`, `${esc(o.what)} · ${b(`${o.amount} USD`)}`], { label: T.btn, href: siteLink(l, "/admin/insights") }) };
}

// ── Empfehlung belohnt (an den Werber) ──
export function referralReward(l: Locale, o: { friend: string }) {
  const T = {
    es: { s: "¡Gracias por tu recomendación! Tienes una clase gratis", t: "¡Tienes una clase gratis!", l1: `${o.friend} tomó su primera clase pagada gracias a tu recomendación.`, l2: "Te regalamos 1 clase con Monica (25 USD). Se usa sola en tu próxima reserva y vale 12 meses.", btn: "Reservar clase" },
    de: { s: "Danke für deine Empfehlung! Du hast eine Gratis-Stunde", t: "Du hast eine Gratis-Stunde!", l1: `${o.friend} hat dank deiner Empfehlung zum ersten Mal bezahlt.`, l2: "Du bekommst 1 Stunde mit Monica geschenkt (25 USD). Sie wird bei deiner nächsten Buchung automatisch verwendet und gilt 12 Monate.", btn: "Stunde buchen" },
    en: { s: "Thanks for your referral! You have a free lesson", t: "You have a free lesson!", l1: `${o.friend} made their first payment thanks to your referral.`, l2: "You get 1 free lesson with Monica (25 USD). It's used automatically on your next booking and is valid for 12 months.", btn: "Book a lesson" },
  }[l];
  return { subject: T.s, ...layout(l, T.t, [esc(T.l1), esc(T.l2)], { label: T.btn, href: siteLink(l, "/buchen?art=lesson") }) };
}

// ── Monica/Dominic sagt ab, verschiebt oder schlägt eine neue Zeit vor (an den Schüler) ──
export type ChangeKind = "cancelled" | "moved" | "proposed";

/** Kurzer Text in der Ich-Form der Lehrperson; steht im Chat und in der E-Mail. */
export function changeText(l: Locale, o: { type: ChangeKind; kind: string; from: string; to?: string | null; tz: string; credit: boolean }) {
  const a = when(l, o.from, o.tz);
  const z = o.to ? when(l, o.to, o.tz) : "";
  const k = kindName(l, o.kind);
  const T = {
    es: {
      cancelled: `Lo siento, tengo que cancelar nuestra cita (${k}) del ${a}.${o.credit ? " El saldo de tu paquete ya está de vuelta." : ""}`,
      moved: `Cambié nuestra cita (${k}) del ${a} al ${z}.`,
      proposed: `¿Podemos cambiar nuestra cita (${k}) del ${a} al ${z}? Acepta o rechaza la nueva hora en «Mis citas».`,
    },
    de: {
      cancelled: `Leider muss ich unseren Termin (${k}) am ${a} absagen.${o.credit ? " Dein Paket-Guthaben ist wieder da." : ""}`,
      moved: `Ich habe unseren Termin (${k}) von ${a} auf ${z} verschoben.`,
      proposed: `Können wir unseren Termin (${k}) von ${a} auf ${z} verlegen? Nimm die neue Zeit unter „Meine Termine“ an oder lehne sie ab.`,
    },
    en: {
      cancelled: `Sorry, I have to cancel our session (${k}) on ${a}.${o.credit ? " Your pack credit has been returned." : ""}`,
      moved: `I moved our session (${k}) from ${a} to ${z}.`,
      proposed: `Could we move our session (${k}) from ${a} to ${z}? Accept or decline the new time in "My lessons".`,
    },
  }[l];
  return T[o.type];
}

export function bookingChange(l: Locale, o: { type: ChangeKind; kind: string; from: string; to?: string | null; tz: string; credit: boolean; teacher: string; note: string | null }) {
  const T = {
    es: { cancelled: `${o.teacher} canceló tu cita`, moved: `${o.teacher} cambió la hora de tu cita`, proposed: `${o.teacher} propone una nueva hora`, n: `Mensaje de ${o.teacher}`, btn: "Mis citas", rebook: "Elegir otra hora", answer: "Aceptar o rechazar" },
    de: { cancelled: `${o.teacher} hat deinen Termin abgesagt`, moved: `${o.teacher} hat deinen Termin verschoben`, proposed: `${o.teacher} schlägt eine neue Zeit vor`, n: `Nachricht von ${o.teacher}`, btn: "Meine Termine", rebook: "Andere Zeit wählen", answer: "Annehmen oder ablehnen" },
    en: { cancelled: `${o.teacher} cancelled your session`, moved: `${o.teacher} moved your session`, proposed: `${o.teacher} suggests a new time`, n: `Message from ${o.teacher}`, btn: "My lessons", rebook: "Choose another time", answer: "Accept or decline" },
  }[l];
  const lines = [esc(changeText(l, o)), ...(o.note ? [`${T.n}:<br>${quote(o.note)}`] : [])];
  const button =
    o.type === "cancelled" ? { label: T.rebook, href: siteLink(l, `/buchen?art=${o.kind}`) }
    : { label: o.type === "proposed" ? T.answer : T.btn, href: siteLink(l, "/schueler") };
  return { subject: T[o.type], ...layout(l, T[o.type], lines, button) };
}

/** Text des Schülers, wenn er einen Vorschlag annimmt oder ablehnt (steht im Chat). */
export function proposalAnswerText(l: Locale, o: { accept: boolean; to: string; tz: string }) {
  const z = when(l, o.to, o.tz);
  return {
    es: o.accept ? `Acepto la nueva hora: ${z}. ¡Gracias!` : `Lo siento, la nueva hora (${z}) no me funciona. Mantengo la hora original.`,
    de: o.accept ? `Ich nehme die neue Zeit an: ${z}. Danke!` : `Die neue Zeit (${z}) passt mir leider nicht. Ich bleibe bei der ursprünglichen Zeit.`,
    en: o.accept ? `I accept the new time: ${z}. Thanks!` : `Sorry, the new time (${z}) doesn't work for me. I'll keep the original time.`,
  }[l];
}

// ── An Monica/Dominic: Schüler hat den Vorschlag beantwortet ──
export function proposalAnswered(l: Locale, o: { student: string; accept: boolean; kind: string; to: string; tz: string }) {
  const T = {
    es: { s: o.accept ? `${o.student} aceptó la nueva hora` : `${o.student} rechazó la nueva hora`, keep: "La cita se queda a la hora original.", btn: "Ver citas" },
    de: { s: o.accept ? `${o.student} hat die neue Zeit angenommen` : `${o.student} hat die neue Zeit abgelehnt`, keep: "Der Termin bleibt zur ursprünglichen Zeit.", btn: "Termine ansehen" },
    en: { s: o.accept ? `${o.student} accepted the new time` : `${o.student} declined the new time`, keep: "The session stays at the original time.", btn: "View bookings" },
  }[l];
  const lines = [`${b(kindName(l, o.kind))}<br>${esc(when(l, o.to, o.tz))}`, ...(o.accept ? [] : [esc(T.keep)])];
  return { subject: T.s, ...layout(l, T.s, lines, { label: T.btn, href: siteLink(l, "/admin") }) };
}
