# Deutsch con Monica online bringen

Schritt für Schritt, ungefähr in dieser Reihenfolge. Alle Schlüssel kommen **nur** in Vercel (Settings → Environment Variables), nie in den Chat oder ins Repository.

## 1. Domain
- `deutschconmonica.com` kaufen (z. B. bei Vercel Domains, Namecheap oder Cloudflare).

## 2. Supabase (Datenbank und Login)
1. Auf supabase.com ein Projekt anlegen (Region: z. B. `us-east-1`, nah an Mexiko).
2. Im SQL-Editor den Inhalt von `supabase/setup-all.sql` einfügen und einmal ausführen (enthält alle Migrationen `0001` bis `0010`). Spätere Migrationen einzeln ausführen.
3. Unter *Project Settings → API* kopieren:
   - `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
4. *Authentication → URL Configuration*: Site URL `https://deutschconmonica.com`, Redirect URL `https://deutschconmonica.com/**`.
5. *Authentication → SMTP*: Resend eintragen (siehe 4.), sonst kommen Login-Links nur sehr begrenzt an.
6. Monica und Dominic einmal anmelden lassen, dann im SQL-Editor: `update public.profiles set role = 'admin' where email in ('…', '…');`

## 3. Vercel (Hosting)
1. Repository `boeseldominic-hash/Monica` importieren, Branch `main`.
2. Umgebungsvariablen aus `.env.example` eintragen, `NEXT_PUBLIC_SITE_URL=https://deutschconmonica.com`.
3. Domain verbinden.
4. `CRON_SECRET` auf einen langen Zufallswert setzen. Die Erinnerungen laufen **stündlich** (`vercel.json`); das braucht Vercel **Pro**. Mit Hobby nur einmal täglich: dann in `vercel.json` `"0 14 * * *"` eintragen.

## 4. Resend (E-Mails)
1. Auf resend.com Konto anlegen, Domain `deutschconmonica.com` hinzufügen, DNS-Einträge setzen.
2. API-Key als `RESEND_API_KEY` in Vercel, `EMAIL_FROM` z. B. `Deutsch con Monica <hola@deutschconmonica.com>`.
3. `MONICA_EMAIL` (Buchungen, Nachrichten) und `DOMINIC_EMAIL` (Sprechpraxis) eintragen.

Was verschickt wird:
- an Monica/Dominic: neue Anfrage, Absage durch Schüler, neue Nachricht, Zahlung eingegangen, Erinnerung am Vortag
- an Schüler: bestätigt / abgelehnt / abgesagt, neue Nachricht von Monica, Erinnerung am Vortag mit Meet-Link
- Nachrichten-E-Mails höchstens eine pro Gespräch alle 30 Minuten

## 5. Stripe (Zahlungen)
1. Stripe-Konto anlegen. Monica ist in Mexiko gemeldet: Konto auf **Mexiko** eröffnen, Auszahlung auf ihr Bankkonto. Preise laufen in **USD**.
   Auszahlung: In den Auszahlungs-Einstellungen Monicas mexikanisches Peso-Konto (z. B. BBVA) mit der 18-stelligen **CLABE** eintragen. Stripe rechnet die USD-Zahlungen in Pesos um und überweist automatisch (Mexiko-Konten können nicht in USD ausgezahlt werden).
2. Erst im **Testmodus** testen: `STRIPE_SECRET_KEY` (sk_test_…) in Vercel.
3. *Developers → Webhooks*: Endpoint `https://deutschconmonica.com/api/stripe/webhook`, Ereignisse
   `checkout.session.completed`, `customer.subscription.created`, `customer.subscription.updated`, `customer.subscription.deleted`.
   Den Signing Secret als `STRIPE_WEBHOOK_SECRET` eintragen.
4. *Settings → Billing → Customer portal* aktivieren (Kündigen, Zahlungsmethode, Rechnungen).
5. Wenn alles klappt: auf Live-Schlüssel umstellen (neuer Webhook im Live-Modus!).

Wie bezahlt wird:
- **Stunden:** Schüler fragt an → Monica bestätigt → Schüler bekommt E-Mail und sieht unter *Meine Termine* „Jetzt bezahlen“.
- **Pakete:** bezahlbar, sobald Monica eine Stunde des Pakets bestätigt hat. Danach ist die Lernplattform bis zum Ende der Paket-Gültigkeit inklusive.
- **Abo:** Seite `/abo` – Plattform monatlich oder jährlich, Module dazu. Beim Jahresabo kosten Module 12 Monatspreise.
- Monicas Preise und Rabatte (`/admin/preise`) gelten automatisch, auch persönliche Rabatte.
- Ohne Stripe kann Monica Zahlungen wie bisher von Hand als bezahlt markieren.
