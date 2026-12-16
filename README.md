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

## Lernplattform (Phase 2)

- Seiten: `/lernen` (Punkte, Niveauwahl), `/lernen/ueben/[a1–c2]` (Runde mit 6 Übungen), `/lernen/archiv`.
- **Keine laufenden KI-Kosten:** Runden kommen aus einem festen Übungsvorrat (`src/content/pool/*.json` plus
  36 handgeschriebene Beispiele in `src/content/exercise-bank.ts`). Gelöste Übungen bekommt dieselbe Person nicht wieder.
- Vorrat einmalig erzeugen (Batch-API, halber Preis, ca. 45 USD für rund 8.600 Übungen):
  ```
  ant auth login        # oder ANTHROPIC_API_KEY setzen
  node scripts/generate-pool.mts plan
  node scripts/generate-pool.mts submit
  node scripts/generate-pool.mts collect   # nach 1 bis 24 Stunden
  ```
  Das Skript prüft jede Übung, verwirft Doppelte und hängt neue an die JSON-Dateien an. Später nachlegen geht genauso.
- Punkte rechnet der Server neu (`/api/lernen/ergebnis`): 10 pro richtiger Antwort, +2 je Niveau, +10 für eine perfekte Runde.
- Ohne Supabase bleibt der Fortschritt im Browser (localStorage). Mit Supabase: `supabase/migrations/0002_attempts.sql`
  ausführen; der Server braucht `SUPABASE_SERVICE_ROLE_KEY`.
