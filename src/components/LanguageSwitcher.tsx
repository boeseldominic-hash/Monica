"use client";

import { useLocale, useTranslations } from "next-intl";
import { usePathname, useRouter } from "@/i18n/navigation";
import { routing, type Locale } from "@/i18n/routing";

const LABELS: Record<Locale, string> = { es: "ES", de: "DE", en: "EN" };
const NAMES: Record<Locale, string> = { es: "Español", de: "Deutsch", en: "English" };

export function LanguageSwitcher() {
  const t = useTranslations("nav");
  const locale = useLocale() as Locale;
  const pathname = usePathname();
  const router = useRouter();

  return (
    <div role="group" aria-label={t("language")} className="flex rounded-full bg-paper p-[3px] shadow-[inset_0_0_0_1.5px_rgb(28_27_58/.12)] text-[11px] font-bold leading-none">
      {routing.locales.map((l) => (
        <button
          key={l}
          type="button"
          lang={l}
          title={NAMES[l]}
          aria-pressed={l === locale}
          onClick={() => router.replace(pathname, { locale: l })}
          className={`inline-flex h-8 min-w-8 items-center justify-center rounded-full px-2 transition-colors ${l === locale ? "bg-ink text-cream" : "hover:bg-sun-soft"}`}
        >
          {LABELS[l]}
        </button>
      ))}
    </div>
  );
}
