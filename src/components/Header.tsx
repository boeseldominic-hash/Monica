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
    <header className="sticky top-0 z-40 px-3 pt-3">
      <div className="mx-auto flex max-w-6xl items-center gap-4 rounded-2xl border border-ink/[.07] bg-paper/90 px-4 py-2.5 shadow-[0_8px_30px_-12px_rgb(31_29_36/.18)] backdrop-blur">
        <Link href="/" className="shrink-0" aria-label="Deutsch con Monica">
          <Logo />
        </Link>
        <nav className="ml-4 hidden items-center gap-5 whitespace-nowrap text-sm font-semibold lg:flex">
          {SECTIONS.map((s) => (
            <Link key={s} href={{ pathname: "/", hash: s }} className="hover:text-coral">
              {t(s)}
            </Link>
          ))}
          <Link href="/lernen" className="rounded-full border border-ink/15 bg-sun px-3.5 py-1 hover:bg-sun-soft">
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
            className="rounded-lg border border-ink/15 bg-paper px-2.5 py-1.5 text-sm font-bold lg:hidden"
            aria-expanded={open}
            onClick={() => setOpen((o) => !o)}
          >
            {t("menu")}
          </button>
        </div>
      </div>
      {open && (
        <nav className="mx-auto mt-2 max-w-6xl rounded-2xl border border-ink/[.07] bg-paper px-5 py-4 shadow-[0_8px_30px_-12px_rgb(31_29_36/.18)] lg:hidden">
          <ul className="grid gap-3 font-semibold">
            {SECTIONS.map((s) => (
              <li key={s}>
                <Link href={{ pathname: "/", hash: s }} onClick={() => setOpen(false)}>
                  {t(s)}
                </Link>
              </li>
            ))}
            <li>
              <Link href="/lernen" onClick={() => setOpen(false)} className="inline-block rounded-full border border-ink/15 bg-sun px-3.5 py-1">
                {t("platform")}
              </Link>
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
