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
};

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
    .select("full_name, role, portal_access_until")
    .eq("id", user.id)
    .single();

  const role: Role = profile?.role === "admin" ? "admin" : "student";
  const until = profile?.portal_access_until ? new Date(profile.portal_access_until) : null;
  return {
    id: user.id,
    email: user.email ?? null,
    fullName: profile?.full_name ?? null,
    role,
    // Monica (Admin) nutzt alle Übungen kostenlos.
    hasPortalAccess: role === "admin" || (until !== null && until > new Date()),
  };
}

export type Access = "ok" | "preview" | "login" | "forbidden" | "subscribe";

/** Prüft, ob der Nutzer eine Seite sehen darf. */
export async function checkAccess(need: "account" | "portal" | "admin"): Promise<{ access: Access; viewer: Viewer | null }> {
  if (!isSupabaseConfigured) return { access: "preview", viewer: null };
  const viewer = await getViewer();
  if (!viewer) return { access: "login", viewer };
  if (need === "admin" && viewer.role !== "admin") return { access: "forbidden", viewer };
  if (need === "portal" && !viewer.hasPortalAccess) return { access: "subscribe", viewer };
  return { access: "ok", viewer };
}
