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
- Übungen erzeugt Claude (`src/lib/exercises/generate.ts`, Modell `claude-opus-5-5`, strukturierte Ausgabe).
  Jede Übung bekommt einen Fingerabdruck (`exercises.fingerprint`, eindeutig), und die letzten Sätze einer Person
  gehen als Sperrliste in die Anfrage. So wiederholt sich nichts.
- Ohne `ANTHROPIC_API_KEY` gibt es 36 Beispielübungen (`src/content/exercise-bank.ts`).
  Ohne Supabase bleibt der Fortschritt im Browser (localStorage).
- Punkte rechnet der Server neu (`/api/lernen/ergebnis`): 10 Punkte pro richtiger Antwort, +2 je Niveau, +10 für eine perfekte Runde.
- Tageslimit: 150 neue Übungen pro Person (`DAILY_LIMIT`), damit die API-Kosten planbar bleiben.
- Datenbank: `supabase/migrations/0002_exercises.sql` ausführen. Server braucht `SUPABASE_SERVICE_ROLE_KEY`.
