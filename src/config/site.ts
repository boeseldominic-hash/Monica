export type BookKind = "trial" | "lesson" | "pack5" | "pack10" | "native";

/** Link zur eigenen Buchungsseite (ersetzt Cal.com). */
export const bookHref = (locale: string, kind: BookKind = "trial") => `/${locale}/buchen?art=${kind}`;
