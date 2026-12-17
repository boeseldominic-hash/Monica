"use client";

import { useEffect, useRef, useState } from "react";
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
  // Aktiven Reiter auf dem Handy sichtbar machen (die Reiterleiste scrollt dort seitwärts)
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && rail.current && rail.current.scrollWidth > rail.current.clientWidth) {
      rail.current.scrollLeft = el.offsetLeft - rail.current.clientWidth / 2 + el.offsetWidth / 2;
    }
  }, [path]);
  const pill = (active: boolean) =>
    `shrink-0 rounded-full border-2 px-3.5 py-1.5 text-sm font-bold whitespace-nowrap ${active ? "border-ink bg-ink text-cream" : "border-transparent hover:border-ink hover:bg-paper"}`;
  return (
    <div className="border-b border-ink/10 bg-sun-soft" data-learn-nav>
      <div className="mx-auto flex max-w-6xl flex-col md:flex-row md:items-center md:gap-2 md:px-5 md:py-2.5">
        <div className="relative min-w-0 md:flex-1">
          <div ref={rail} className="no-scrollbar flex items-center gap-1.5 overflow-x-auto scroll-px-5 px-5 py-2.5 md:flex-wrap md:overflow-visible md:p-0" data-learn-tabs>
            <span className="mr-2 hidden shrink-0 font-display text-sm font-bold text-ink-soft lg:block">{t("label")}</span>
            {TABS.map((tab) => {
              const active = tab.match(path);
              return (
                <Link key={tab.key} href={tab.href} aria-current={active ? "page" : undefined} className={pill(active)}>
                  {t(tab.key)}
                </Link>
              );
            })}
          </div>
          {/* weicher Rand rechts: zeigt auf dem Handy, dass es weitergeht */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-sun-soft md:hidden" />
        </div>
        <div className="flex items-center gap-1.5 border-t border-ink/10 px-5 py-2 md:border-0 md:p-0">
          <Link href="/nachrichten" aria-current={path.startsWith("/nachrichten") ? "page" : undefined} className={`inline-flex items-center gap-1.5 ${pill(path.startsWith("/nachrichten"))}`} data-nav-messages>
            {t("messages")}
            {unread > 0 && <span className="rounded-full bg-coral px-1.5 text-xs text-white" data-unread>{unread}</span>}
          </Link>
          <Link href="/schueler" aria-current={path.startsWith("/schueler") ? "page" : undefined} className={pill(path.startsWith("/schueler"))}>
            {t("bookings")}
          </Link>
          <Link href="/login" className="ml-auto shrink-0 whitespace-nowrap rounded-full border border-ink/10 bg-paper px-3.5 py-1.5 text-sm font-bold hover:bg-sun md:ml-0">
            {t("login")}
          </Link>
        </div>
      </div>
    </div>
  );
}
