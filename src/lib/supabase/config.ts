export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY ?? "";

/** Ohne Supabase-Zugangsdaten läuft die Seite im Vorschau-Modus (keine Konten). */
export const isSupabaseConfigured = Boolean(supabaseUrl && supabaseAnonKey);
