import { getTranslations } from "next-intl/server";
import { getViewer } from "@/lib/auth";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { Link } from "@/i18n/navigation";
import { Logo } from "./Logo";
import { PixelSchnauzer } from "./PixelSchnauzer";

export async function Footer() {
  const t = await getTranslations("footer");
  const tp = await getTranslations("placement");
  // Link zu Monicas Übersicht: in der Vorschau immer, sonst nur für Admin
  const showAdmin = !isSupabaseConfigured || (await getViewer())?.role === "admin";
  return (
    <footer className="relative mt-10 border-t border-ink/10 bg-ink text-cream">
      <div className="absolute -top-[76px] right-8 sm:right-16">
        <PixelSchnauzer size={150} mood="sleep" />
      </div>
      <div className="mx-auto grid max-w-6xl gap-8 px-5 py-12 sm:grid-cols-[1.4fr_1fr]">
        <div>
          <Logo light />
          <p className="mt-3 text-cream/70">{t("tagline")}</p>
        </div>
        <ul className="grid gap-2 text-sm font-semibold sm:justify-self-end">
          <li><Link href="/lernen" className="hover:text-sun">{t("platform")}</Link></li>
          <li><Link href="/einstufung" className="hover:text-sun">{tp("nav")}</Link></li>
          <li><Link href="/datenschutz" className="hover:text-sun">{t("privacy")}</Link></li>
          <li><Link href="/agb" className="hover:text-sun">{t("terms")}</Link></li>
          {showAdmin && (
            <li><Link href="/admin/insights" className="text-sun hover:underline" data-admin-link>{t("admin")}</Link></li>
          )}
        </ul>
      </div>
      <p className="border-t border-cream/15 px-5 py-4 text-center text-xs text-cream/50">
        © {new Date().getFullYear()} Deutsch con Monica · {t("rights")}
        <br />
        <a href="https://openmoji.org" target="_blank" rel="noopener noreferrer" className="hover:text-sun">{t("pictureCredit")}</a>
      </p>
    </footer>
  );
}
