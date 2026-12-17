import { isSupabaseConfigured } from "./supabase/config";
import { createClient } from "./supabase/server";

export type Role = "student" | "admin";

export type Viewer = {
  id: string;
  email: string | null;
  fullName: string | null;
  role: Role;
  /** Aktives Lernportal-Abo (oder laufendes Stundenpaket). */
  hasPortalAccess: boolean;
  /** Gebuchte Zusatzmodule (med, tech, jur, goethe), jeweils noch gültig. */
  modules: ModuleKey[];
};

export type ModuleKey = "med" | "tech" | "jur" | "goethe";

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
  const modules = (["med", "tech", "jur", "goethe"] as ModuleKey[]).filter((k) => role === "admin" || (booked[k] && new Date(booked[k]) > now));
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

export type Access = "ok" | "preview" | "login" | "forbidden" | "subscribe";

/** Prüft, ob der Nutzer eine Seite sehen darf. */
export async function checkAccess(need: "account" | "portal" | "admin" | ModuleKey): Promise<{ access: Access; viewer: Viewer | null }> {
  if (!isSupabaseConfigured) return { access: "preview", viewer: null };
  const viewer = await getViewer();
  if (!viewer) return { access: "login", viewer };
  if (need === "admin" && viewer.role !== "admin") return { access: "forbidden", viewer };
  if (need === "portal" && !viewer.hasPortalAccess) return { access: "subscribe", viewer };
  // Module setzen das Plattform-Abo voraus
  if (need !== "account" && need !== "portal" && need !== "admin" && !(viewer.hasPortalAccess && viewer.modules.includes(need)))
    return { access: "subscribe", viewer };
  return { access: "ok", viewer };
}
