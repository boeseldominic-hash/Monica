import { defineRouting } from "next-intl/routing";

// Annahme: Spanisch ist Standard, weil Monicas Schüler vor allem Spanisch sprechen.
export const routing = defineRouting({
  locales: ["es", "de", "en"],
  defaultLocale: "es",
  localePrefix: "always",
});

export type Locale = (typeof routing.locales)[number];
