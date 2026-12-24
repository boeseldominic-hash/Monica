"use client";

import { bookHref } from "@/config/site";

import { useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { LanguageSwitcher } from "./LanguageSwitcher";
import { Logo } from "./Logo";

const SECTIONS = ["about", "levels", "pricing", "faq"] as const;

export function Header() {
  const t = useTranslations("nav");
  const bookingUrl = bookHref(useLocale());
  const [open, setOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-ink/10 bg-cream/85 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-4 px-5 py-3">
        <Link href="/" className="shrink-0" aria-label="Deutsch con Monica">
          <Logo />
        </Link>
        <nav className="ml-4 hidden items-center gap-5 whitespace-nowrap text-sm font-semibold lg:flex">
          {SECTIONS.map((s) => (
            <Link key={s} href={{ pathname: "/", hash: s }} className="hover:text-salmon-deep">
              {t(s)}
            </Link>
          ))}
          <Link href="/lernen" className="rounded-full bg-sun px-3.5 py-1 hover:bg-sun-soft">
            {t("platform")}
          </Link>
        </nav>
        <div className="ml-auto flex items-center gap-3">
          <LanguageSwitcher />
          <a href={bookingUrl} className="btn btn-primary hidden !py-2 text-sm md:inline-flex">
            {t("cta")}
          </a>
          <button
            type="button"
            className="btn btn-light menu-btn !px-3.5 !py-2 text-sm lg:hidden"
            aria-expanded={open}
            data-menu-toggle
            onClick={() => setOpen((o) => !o)}
          >
            <span className="burger" aria-hidden="true"><i /><i /><i /></span>
            {t("menu")}
          </button>
        </div>
      </div>
      {/* Immer im HTML (auch für die statische Vorschau), nur ein- und ausgeblendet */}
      <nav data-mobile-menu data-open={open} className="menu-panel lg:hidden" aria-hidden={!open}>
        <div className="menu-inner">
          <ul className="grid gap-1 border-t border-ink/10 bg-paper px-5 py-4 font-semibold">
            {SECTIONS.map((s) => (
              <li key={s}>
                <Link href={{ pathname: "/", hash: s }} onClick={() => setOpen(false)} className="block py-2">
                  {t(s)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/lernen" onClick={() => setOpen(false)} className="mt-1 inline-block rounded-full border border-ink/10 bg-sun px-4 py-2">
                {t("platform")}
              </Link>
            </li>
            <li>
              <a href={bookingUrl} className="btn btn-primary mt-2 w-full">
                {t("cta")}
              </a>
            </li>
          </ul>
        </div>
      </nav>
    </header>
  );
}
