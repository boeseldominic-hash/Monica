export type BookKind = "trial" | "lesson" | "pack5" | "pack10" | "native";

/** Link zur eigenen Buchungsseite (ersetzt Cal.com). */
export const bookHref = (locale: string, kind: BookKind = "trial") => `/${locale}/buchen?art=${kind}`;

/**
 * Zusatzmodule (Medizin, Technik, Recht, Goethe) verkaufen? Dominic 2026-12-20: erst wieder,
 * wenn genug Inhalt da ist. Bis dahin "Disponible pronto", nicht buchbar; Monica kann sie im Panel
 * (Zugänge) trotzdem freischalten und als Admin ansehen.
 */
export const MODULES_FOR_SALE = false;
