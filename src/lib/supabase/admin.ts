import "server-only";
import { createClient } from "@supabase/supabase-js";
import { supabaseUrl } from "./config";

const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY ?? "";

/** Server-Client mit Service-Rolle (umgeht RLS). Nur in Route-Handlern verwenden. */
export function createAdminClient() {
  if (!supabaseUrl || !serviceKey) return null;
  return createClient(supabaseUrl, serviceKey, { auth: { persistSession: false } });
}
