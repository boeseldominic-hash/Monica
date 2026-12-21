import { isSupabaseConfigured } from "./supabase/config";
import { GOETHE_PRODUCTS, type GoetheProduct } from "./pricing";
import { createClient } from "./supabase/server";

export type Role = "student" | "admin";

export type Viewer = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: Role;
  /** Aktives Lernportal-Abo (oder laufendes Stundenpaket). */
  hasPortalAccess: boolean;
  /** Gebuchte Zusatzmodule (med, tech, jur, goetheA1 … goetheC2), jeweils noch gültig. */
  modules: ModuleKey[];
};

export type ModuleKey = "med" | "tech" | "jur" | GoetheProduct;
export const MODULE_KEYS: ModuleKey[] = ["med", "tech", "jur", ...GOETHE_PRODUCTS];

/** Liefert den angemeldeten Nutzer mit Rolle, oder null. */
export async function getViewer(): Promise<Viewer | null> {
  if (!isSupabaseConfigured) return null;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const { data: profile } = await supabase
    .from("profiles")
    .select("full_name, role, portal_access_until, module_access")
    .eq("id", user.id)
    .single();

  const role: Role = profile?.role === "admin" ? "admin" : "student";
  const until = profile?.portal_access_until ? new Date(profile.portal_access_until) : null;
  const now = new Date();
  const booked = (profile?.module_access ?? {}) as Record<string, string>;
  const valid = (k: string) => Boolean(booked[k] && new Date(booked[k]) > now);
  // Früher gab es "goethe" für alle Stufen: gilt weiter für jede Stufe
  const modules = MODULE_KEYS.filter((k) => role === "admin" || valid(k) || (k.startsWith("goethe") && valid("goethe")));
  return {
    id: user.id,
    email: user.email ?? null,
    fullName: profile?.full_name ?? null,
    role,
    // Monica (Admin) nutzt alle Übungen kostenlos.
    hasPortalAccess: role === "admin" || (until !== null && until > now),
    modules,
  };
}

export type Access = "ok" | "preview" | "login" | "forbidden" | "subscribe" | "grammar";

/** Wie lange eine bezahlte Stunde das Grammatikportal freischaltet (ab dem Termin). */
export const GRAMMAR_DAYS_AFTER_LESSON = 30;

/**
 * Grammatikportal: mit Plattform-Abo oder als Unterrichtsschüler, d. h. eine bezahlte Stunde
 * (auch per Guthaben) liegt höchstens 30 Tage zurück oder steht noch an, oder ein bezahltes Paket ist gültig.
 */
async function hasLessonAccess(viewer: Viewer): Promise<boolean> {
  const supabase = await createClient();
  const since = new Date(Date.now() - GRAMMAR_DAYS_AFTER_LESSON * 86400000).toISOString();
  const [{ count: lessons }, { count: packs }] = await Promise.all([
    supabase
      .from("bookings")
      .select("id", { count: "exact", head: true })
      .eq("student_id", viewer.id)
      // bezahlt oder per Guthaben; die gratis Probestunde (Empfehlung) schaltet nichts frei
      .or("paid_with_credit.eq.true,and(paid.eq.true,price_usd.gt.0)")
      .in("status", ["requested", "confirmed", "done"])
      .gte("starts_at", since),
    supabase
      .from("packages")
      .select("id", { count: "exact", head: true })
      .eq("student_id", viewer.id)
      .eq("paid", true)
      .gt("valid_until", new Date().toISOString()),
  ]);
  return (lessons ?? 0) > 0 || (packs ?? 0) > 0;
}

/** Prüft, ob der Nutzer eine Seite sehen darf. */
export async function checkAccess(need: "account" | "portal" | "admin" | "grammar" | ModuleKey): Promise<{ access: Access; viewer: Viewer | null }> {
  if (!isSupabaseConfigured) return { access: "preview", viewer: null };
  const viewer = await getViewer();
  if (!viewer) return { access: "login", viewer };
  if (need === "admin" && viewer.role !== "admin") return { access: "forbidden", viewer };
  if (need === "portal" && !viewer.hasPortalAccess) return { access: "subscribe", viewer };
  if (need === "grammar") return { access: viewer.hasPortalAccess || (await hasLessonAccess(viewer)) ? "ok" : "grammar", viewer };
  // Module setzen das Plattform-Abo voraus
  if (need !== "account" && need !== "portal" && need !== "admin" && !(viewer.hasPortalAccess && viewer.modules.includes(need)))
    return { access: "subscribe", viewer };
  return { access: "ok", viewer };
}
