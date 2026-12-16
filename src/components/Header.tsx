"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

const SECTIONS = ["about", "levels", "portal", "modules", "pricing", "faq"] as const;

export function Header({ bookingUrl }: { bookingUrl: string }) {
  const t = useTranslations("nav");
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b-2 border-ink bg-cream/90 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <Link href="/" className="shrink-0" aria-label="Deutsch con Monica">
          <Logo />
        </Link>
        <nav className="ml-4 hidden items-center gap-5 whitespace-nowrap text-sm font-semibold xl:flex">
          {SECTIONS.map((s) => (
            <Link key={s} href={{ pathname: "/", hash: s }} className="hover:text-coral">
              {t(s)}
            </Link>
          ))}
          <Link href="/grammatik" className="hover:text-coral">
            {t("grammar")}
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <LanguageSwitcher />
          <Link href="/login" className="hidden text-sm font-semibold hover:text-coral sm:block">
            {t("login")}
          </Link>
          <a href={bookingUrl} className="btn btn-primary hidden !py-2 text-sm md:inline-flex">
            {t("cta")}
          </a>
          <button
            type="button"
            className="rounded-lg border-2 border-ink bg-paper px-2.5 py-1.5 text-sm font-bold xl:hidden"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {t("menu")}
          </button>
        </div>
      </div>
      {open && (
        <nav className="border-t-2 border-ink bg-paper px-5 py-4 xl:hidden">
          <ul className="grid gap-3 font-semibold">
            {SECTIONS.map((s) => (
              <li key={s}>
                <Link href={{ pathname: "/", hash: s }} onClick={() => setOpen(false)}>
                  {t(s)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/grammatik">{t("grammar")}</Link>
            </li>
            <li>
              <Link href="/login">{t("login")}</Link>
            </li>
            <li>
              <a href={bookingUrl} className="btn btn-primary mt-2 w-full">
                {t("cta")}
              </a>
            </li>
          </ul>
        </nav>
      )}
    </header>
  );
}
