import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";
import { PixelSchnauzer } from "./PixelSchnauzer";

export function Footer() {
  const t = useTranslations("footer");
  return (
    <footer className="relative mt-10 border-t-2 border-ink bg-ink text-cream">
      <div className="absolute -top-[76px] right-8 sm:right-16">
        <PixelSchnauzer size={110} mood="sleep" />
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.4fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-3 text-cream/70">{t("tagline")}</p>
        </div>
        <ul className="grid gap-2 text-sm font-semibold sm:justify-self-end">
          <li><Link href="/grammatik" className="hover:text-sun">{t("grammar")}</Link></li>
          {/* Seiten folgen in Phase 1 (Aviso de privacidad, Términos) */}
          <li><span className="text-cream/50">{t("privacy")}</span></li>
          <li><span className="text-cream/50">{t("terms")}</span></li>
        </ul>
      </div>
      <p className="border-t border-cream/15 px-5 py-4 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} Deutsch con Monica · {t("rights")}
      </p>
    </footer>
  );
}
