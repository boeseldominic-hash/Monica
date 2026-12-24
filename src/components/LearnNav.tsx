"use client";

import { useEffect, useRef, useState } from "react";
import { useLocale, useTranslations } from "next-intl";
import { previewUnread } from "./chat/store";
import { Link, usePathname } from "@/i18n/navigation";
import { createClient } from "@/lib/supabase/client";
import { isSupabaseConfigured } from "@/lib/supabase/config";

// Zwei Gruppen: Lernen (Inhalte) und Mein Bereich (eigene Daten, Kontakt, Termine)
const LEARN_TABS = [
  { key: "practice", href: "/lernen", icon: "M12 20h9M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z", match: (p: string) => p === "/lernen" || p.startsWith("/lernen/ueben") },
  { key: "vocab", href: "/lernen/vokabeln", icon: "M3 7h13v13H3zM8 3h13v13h-5", match: (p: string) => p.startsWith("/lernen/vokabeln") },
  { key: "games", href: "/lernen/spiele", icon: "M6 11h4M8 9v4M15 12h.01M18 10h.01M17.3 5H6.7a4 4 0 0 0-3.95 3.4L2 14a3 3 0 0 0 5.3 2.3L9 14h6l1.7 2.3A3 3 0 0 0 22 14l-.75-5.6A4 4 0 0 0 17.3 5z", match: (p: string) => p.startsWith("/lernen/spiele") },
  { key: "grammar", href: "/grammatik", icon: "M4 19.5A2.5 2.5 0 0 1 6.5 17H20V3H6.5A2.5 2.5 0 0 0 4 5.5zM4 19.5A2.5 2.5 0 0 0 6.5 22H20v-5", match: (p: string) => p.startsWith("/grammatik") },
  { key: "modules", href: "/lernen/module", icon: "M3 3h7v7H3zM14 3h7v7h-7zM3 14h7v7H3zM14 14h7v7h-7z", match: (p: string) => p.startsWith("/lernen/module") },
] as const;
const MINE_TABS = [
  { key: "progress", href: "/lernen/statistik", icon: "M3 3v18h18M7 15l4-4 3 3 6-6", match: (p: string) => p.startsWith("/lernen/statistik") },
  { key: "archive", href: "/lernen/archiv", icon: "M3 4h18v4H3zM5 8v12h14V8M10 12h4", match: (p: string) => p.startsWith("/lernen/archiv") },
  { key: "messages", href: "/nachrichten", icon: "M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z", match: (p: string) => p.startsWith("/nachrichten") },
  { key: "bookings", href: "/schueler", icon: "M3 5h18v16H3zM16 3v4M8 3v4M3 10h18", match: (p: string) => p.startsWith("/schueler") },
] as const;

function Icon({ d }: { d: string }) {
  return (
    <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden className="shrink-0">
      <path d={d} />
    </svg>
  );
}

/** Unternavigation der Lernplattform: Üben, Grammatik, Module, Archiv und Anmelden. */
export function LearnNav() {
  const t = useTranslations("learnNav");
  const locale = useLocale();
  const path = usePathname();
  // Ungelesene Nachrichten von Monica als kleines Abzeichen
  const [unread, setUnread] = useState(0);
  useEffect(() => {
    fetch("/api/chat/ungelesen", { cache: "no-store" })
      .then((r) => r.json())
      .then((d: { count?: number; preview?: boolean }) => setUnread(d.preview ? previewUnread(false) : d.count ?? 0))
      .catch(() => {});
  }, [path]);
  // Angemeldet? Dann "Abmelden" statt "Anmelden" zeigen (ohne Supabase, z. B. in der Vorschau, bleibt "Anmelden")
  const [signedIn, setSignedIn] = useState(false);
  useEffect(() => {
    if (!isSupabaseConfigured) return;
    const sb = createClient();
    sb.auth.getSession().then(({ data }) => setSignedIn(Boolean(data.session)));
    const { data } = sb.auth.onAuthStateChange((_e, session) => setSignedIn(Boolean(session)));
    return () => data.subscription.unsubscribe();
  }, []);
  async function signOut() {
    await createClient().auth.signOut();
    window.location.href = `/${locale}`;
  }
  // Aktiven Reiter auf dem Handy sichtbar machen (die Reiterleiste scrollt dort seitwärts)
  const rail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const el = rail.current?.querySelector<HTMLElement>('[aria-current="page"]');
    if (el && rail.current && rail.current.scrollWidth > rail.current.clientWidth) {
      rail.current.scrollLeft = el.offsetLeft - rail.current.clientWidth / 2 + el.offsetWidth / 2;
    }
  }, [path]);
  const tab = (active: boolean) =>
    `inline-flex shrink-0 items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-bold whitespace-nowrap transition-colors ${active ? "bg-ink text-cream" : "text-ink hover:bg-sun-soft"}`;
  const group = "inline-flex shrink-0 items-center gap-1 rounded-full border border-ink/10 bg-paper p-1 shadow-sm";
  const label = "mr-2 hidden shrink-0 text-xs font-bold uppercase tracking-wide text-ink-soft lg:block xl:hidden";
  return (
    <div className="border-b border-ink/10 bg-sun-soft" data-learn-nav>
      <div className="mx-auto flex max-w-6xl flex-col gap-2 py-2.5 xl:flex-row xl:items-center xl:justify-between xl:gap-4 xl:px-5">
        <div className="relative min-w-0 xl:shrink-0">
          <div ref={rail} className="no-scrollbar flex items-center overflow-x-auto scroll-px-5 px-5 xl:overflow-visible xl:p-0" data-learn-tabs>
            <span className={label}>{t("groupLearn")}</span>
            <nav aria-label={t("groupLearn")} className={group}>
              {LEARN_TABS.map((x) => {
                const active = x.match(path);
                return (
                  <Link key={x.key} href={x.href} aria-current={active ? "page" : undefined} className={tab(active)}>
                    <Icon d={x.icon} />
                    {t(x.key)}
                  </Link>
                );
              })}
            </nav>
          </div>
          {/* weicher Rand rechts: zeigt auf dem Handy, dass es weitergeht */}
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-sun-soft xl:hidden" />
        </div>
        <div className="flex min-w-0 items-center gap-2 px-5 xl:shrink-0 xl:p-0">
          <div className="relative min-w-0 flex-1">
          <div className="no-scrollbar flex items-center gap-2 overflow-x-auto xl:overflow-visible">
            <span className={label}>{t("groupMine")}</span>
            <nav aria-label={t("groupMine")} className={group}>
              {MINE_TABS.map((x) => {
                const active = x.match(path);
                return (
                  <Link key={x.key} href={x.href} aria-current={active ? "page" : undefined} className={tab(active)} {...(x.key === "messages" ? { "data-nav-messages": true } : {})}>
                    <Icon d={x.icon} />
                    {t(x.key)}
                    {x.key === "messages" && unread > 0 && <span className="rounded-full bg-coral px-1.5 text-xs text-white" data-unread>{unread}</span>}
                  </Link>
                );
              })}
            </nav>
          </div>
          <span aria-hidden className="pointer-events-none absolute inset-y-0 right-0 w-6 bg-gradient-to-l from-sun-soft xl:hidden" />
          </div>
            {signedIn && (
              <Link href="/passwort" aria-current={path.startsWith("/passwort") ? "page" : undefined} title={t("password")} aria-label={t("password")} className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-paper px-2.5 text-sm font-bold whitespace-nowrap shadow-sm hover:bg-sun sm:px-3.5" data-nav-password>
                <Icon d="M15.5 7.5a3.5 3.5 0 1 1-7 0 3.5 3.5 0 0 1 7 0zM12 11v10M12 17h3M12 20h2" />
                <span className="hidden sm:inline">{t("password")}</span>
              </Link>
            )}
            {signedIn ? (
              <button type="button" onClick={signOut} data-logout title={t("logout")} aria-label={t("logout")} className="inline-flex h-10 min-w-10 shrink-0 items-center justify-center gap-1.5 rounded-full border border-ink/10 bg-paper px-2.5 text-sm font-bold whitespace-nowrap shadow-sm hover:bg-sun sm:px-3.5">
                <Icon d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9" />
                <span className="hidden sm:inline">{t("logout")}</span>
              </button>
            ) : (
              <Link href="/login" className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-ink/10 bg-paper px-3.5 py-2 text-sm font-bold whitespace-nowrap shadow-sm hover:bg-sun">
                <Icon d="M20 21a8 8 0 0 0-16 0M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8z" />
                {t("login")}
              </Link>
            )}
        </div>
      </div>
    </div>
  );
}
