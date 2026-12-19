import { NextResponse, type NextRequest } from "next/server";
import { createClient } from "@/lib/supabase/server";

/** Ziel des Magic Links aus der Login-E-Mail. */
export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  // Hinter Railways Proxy zeigt request.url auf localhost:8080: echte Adresse aus den Weiterleitungs-Headern
  const host = request.headers.get("x-forwarded-host") ?? request.headers.get("host");
  const proto = request.headers.get("x-forwarded-proto") ?? "https";
  const site = process.env.NEXT_PUBLIC_SITE_URL?.replace(/\/$/, "");
  const origin = host && !/^(localhost|127\.|0\.0\.0\.0)/.test(host) ? `${proto.split(",")[0]}://${host}` : site || new URL(request.url).origin;
  const code = searchParams.get("code");
  const next = searchParams.get("next") ?? "/";
  const safeNext = next.startsWith("/") && !next.startsWith("//") ? next : "/";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) {
      // Gemerkten Empfehlungscode einlösen (die Datenbank prüft, ob das Konto neu ist).
      const ref = request.cookies.get("dcm_ref")?.value;
      if (ref) await supabase.rpc("claim_referral", { p_code: ref }).then(() => {}, () => {});
      return NextResponse.redirect(`${origin}${safeNext}`);
    }
  }
  return NextResponse.redirect(`${origin}/es/login?error=1`);
}
