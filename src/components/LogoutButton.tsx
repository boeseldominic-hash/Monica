"use client";

import { useLocale } from "next-intl";
import type { ReactNode } from "react";
import { createClient } from "@/lib/supabase/client";

/** Abmelden und zur Startseite (z. B. wenn man mit dem falschen Konto angemeldet ist). */
export function LogoutButton({ children, className }: { children: ReactNode; className?: string }) {
  const locale = useLocale();
  async function signOut() {
    await createClient().auth.signOut();
    window.location.href = `/${locale}/login`;
  }
  return (
    <button type="button" onClick={signOut} className={className} data-logout-forbidden>
      {children}
    </button>
  );
}
