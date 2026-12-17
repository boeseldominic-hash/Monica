import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";

/** Zeitzone des Schülers merken (für E-Mails in seiner Ortszeit). Nur gültige IANA-Namen. */
export async function saveTimezone(userId: string, tz: string | undefined) {
  if (!tz || tz.length > 64) return;
  try {
    new Intl.DateTimeFormat("en", { timeZone: tz });
  } catch {
    return;
  }
  await createAdminClient()?.from("profiles").update({ timezone: tz }).eq("id", userId);
}
