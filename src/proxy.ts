import createMiddleware from "next-intl/middleware";
import type { NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { refreshSession } from "./lib/supabase/proxy";

const intl = createMiddleware(routing);

export default async function proxy(request: NextRequest) {
  const response = intl(request);
  // Empfehlungslink ?ref=CODE: 60 Tage merken, eingelöst wird nach Anmeldung oder bei der Buchung.
  const ref = request.nextUrl.searchParams.get("ref")?.trim().toUpperCase();
  if (ref && /^[A-Z0-9]{4,12}$/.test(ref))
    response.cookies.set("dcm_ref", ref, { maxAge: 60 * 24 * 3600, path: "/", sameSite: "lax" });
  return refreshSession(request, response);
}

export const config = {
  // Alles außer API, Auth-Callback, Next-Interna und Dateien mit Endung
  matcher: ["/((?!api|auth|_next|_vercel|.*\\..*).*)"],
};
