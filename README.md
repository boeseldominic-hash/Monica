# Deutsch con Monica

Website für Monicas Deutschunterricht (ES/DE/EN). Next.js 16, next-intl, Tailwind 4, Framer Motion, Supabase.

## Starten
    npm install
    cp .env.example .env.local   # optional: Supabase-Werte eintragen
    npm run dev                  # http://localhost:3000 -> /es

Ohne Supabase-Werte läuft die Seite im Vorschau-Modus (Login und Konto-Bereiche zeigen einen Hinweis).

## Aufbau
- `src/app/[locale]/page.tsx` Landing Page; Texte in `src/messages/{es,de,en}.json`
- `src/config/pricing.ts` Preise (Vorschlag, noch nicht bestätigt)
- `src/components/PixelSchnauzer.tsx` Platzhalter-Maskottchen "Max"
- Rollen: Besucher, Schüler (`student`), Admin (`admin`, Monica). Schema in `supabase/migrations/`, Prüfung in `src/lib/auth.ts`
- Bereiche: `/schueler` (Konto), `/lernen` (Abo oder Admin), `/admin` (nur Monica), `/grammatik` (öffentlich), `/login` (Magic Link)
- `scripts/export-preview.py` erzeugt eine statische Vorschau aus der laufenden App
