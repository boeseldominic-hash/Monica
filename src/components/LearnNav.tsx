"use client";

import { useEffect, useState } from "react";
import { useTranslations } from "next-intl";
import { previewUnread } from "./chat/store";
import { Link, usePathname } from "@/i18n/navigation";

const TABS = [
  { key: "practice", href: "/lernen", match: (p: string) => p === "/lernen" || p.startsWith("/lernen/ueben") },
  { key: "grammar", href: "/grammatik", match: (p: string) => p.startsWith("/grammatik") },
  { key: "modules", href: "/lernen/module", match: (p: string) => p.startsWith("/lernen/module") },
  { key: "archive", href: "/lernen/archiv", match: (p: string) => p.startsWith("/lernen/archiv") },
  { key: "vocab", href: "/lernen/vokabeln", match: (p: string) => p.startsWith("/lernen/vokabeln") },
  { key: "progress", href: "/lernen/statistik", match: (p: string) => p.startsWith("/lernen/statistik") },
] as const;

/** Unternavigation der Lernplattform: Üben, Grammatik, Module, Archiv und Anmelden. */
export function LearnNav() {
  const t = useTranslations("learnNav");
  const path = usePathname();
  // Ungelesene Nachrichten von Monica als kleines Abzeichen
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    fetch("/api/chat/ungelesen", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { count?: number; preview?: boolean }) => setUnread(d.preview ? previewUnread(false) : d.count ?? 0))
      .catch(() => {});
  }, [path]);
  return (
    <div className="border-b border-ink/10 bg-sun-soft">
      <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2 px-5 py-2.5">
        <span className="mr-2 hidden shrink-0 font-display text-sm font-bold text-ink-soft sm:block">{t("label")}</span>
        {TABS.map((tab) => {
          const active = tab.match(path);
          return (
            <Link
              key={tab.key}
              href={tab.href}
              aria-current={active ? "page" : undefined}
              className={`shrink-0 rounded-full border-2 px-3.5 py-1 text-sm font-bold ${
                active ? "border-ink bg-ink text-cream" : "border-transparent hover:border-ink hover:bg-paper"
              }`}
            >
              {t(tab.key)}
            </Link>
          );
        })}
        <Link
          href="/nachrichten"
          aria-current={path.startsWith("/nachrichten") ? "page" : undefined}
          className={`ml-auto inline-flex shrink-0 items-center gap-1.5 rounded-full border-2 px-3.5 py-1 text-sm font-bold ${
            path.startsWith("/nachrichten") ? "border-ink bg-ink text-cream" : "border-transparent hover:border-ink hover:bg-paper"
          }`}
          data-nav-messages
        >
          {t("messages")}
          {unread > 0 && <span className="rounded-full bg-coral px-1.5 text-xs text-white" data-unread>{unread}</span>}
        </Link>
        <Link href="/schueler" className=" shrink-0 rounded-full border-2 border-transparent px-3.5 py-1 text-sm font-bold hover:border-ink hover:bg-paper">
          {t("bookings")}
        </Link>
        <Link href="/login" className="shrink-0 rounded-full border border-ink/10 bg-paper px-3.5 py-1 text-sm font-bold hover:bg-sun">
          {t("login")}
        </Link>
      </div>
    </div>
  );
}
