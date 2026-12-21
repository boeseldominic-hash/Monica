export type BookKind = "trial" | "lesson" | "pack5" | "pack10" | "native";

/** Link zur eigenen Buchungsseite (ersetzt Cal.com). */
export const bookHref = (locale: string, kind: BookKind = "trial") => `/${locale}/buchen?art=${kind}`;

/**
 * Zusatzmodule (Medizin, Technik, Recht, Goethe pro Stufe) verkaufen? Dominic 2026-12-20 ausgeblendet,
 * 2026-12-21 nach dem Ausbau (~600 Übungen je Fachmodul, ~300 je Goethe-Stufe) wieder freigeschaltet.
 * false zeigt "Disponible pronto"; Monica kann im Panel (Zugänge) trotzdem freischalten.
 */
export const MODULES_FOR_SALE = true;
