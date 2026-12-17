export type BookKind = "trial" | "lesson" | "native";

/** Link zur eigenen Buchungsseite (ersetzt Cal.com). */
export const bookHref = (locale: string, kind: BookKind = "trial") => `/${locale}/buchen?art=${kind}`;
