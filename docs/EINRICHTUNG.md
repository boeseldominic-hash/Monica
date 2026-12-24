# Deutsch con Monica online bringen

Schritt für Schritt, ungefähr in dieser Reihenfolge. Alle Schlüssel kommen **nur** in Railway (Service → Variables), nie in den Chat oder ins Repository.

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

## 3. Railway (Hosting)
1. Auf railway.com mit GitHub anmelden, Plan **Hobby** (5 USD/Monat inkl. 5 USD Verbrauch). Unter *Workspace → Usage* eine E-Mail-Warnung bei 5 USD und ein Hard Limit bei 10 USD setzen.
2. *New Project → Deploy from GitHub repo* → `boeseldominic-hash/Monica`, Branch `main`. Railway erkennt Next.js und nutzt `npm run build` / `npm start` (Node laut `engines` ≥ 20.9).
3. Im Service unter *Variables* die Umgebungsvariablen eintragen (`NEXT_PUBLIC_SITE_URL=https://deutschconmonica.com`). `NEXT_PUBLIC_*` werden beim Build eingebaut: nach Änderungen neu deployen.
4. *Settings → Networking*: Testadresse generieren (`….up.railway.app`, auch als Redirect URL in Supabase eintragen) und Custom Domains `deutschconmonica.com` und `www.deutschconmonica.com` hinzufügen; die angezeigten CNAME- und TXT-Einträge in Cloudflare setzen (graue Wolke, DNS only).
5. Erinnerungen: `CRON_SECRET` auf einen langen Zufallswert setzen. Auf cron-job.org einen stündlichen Job für `https://deutschconmonica.com/api/cron/erinnerungen` (GET) anlegen, Header `Authorization: Bearer <CRON_SECRET>`. (`vercel.json` wird nur bei Vercel genutzt.)

## 4. Resend (E-Mails)
1. Auf resend.com Konto anlegen, Domain `deutschconmonica.com` hinzufügen, DNS-Einträge setzen.
2. API-Key als `RESEND_API_KEY` in Railway, `EMAIL_FROM` z. B. `Deutsch con Monica <hola@deutschconmonica.com>`.
3. `MONICA_EMAIL` (Buchungen, Nachrichten) und `DOMINIC_EMAIL` (Sprechpraxis) eintragen.

Was verschickt wird:
- an Monica/Dominic: neue Anfrage, Absage durch Schüler, neue Nachricht, Zahlung eingegangen, Erinnerung am Vortag
- an Schüler: bestätigt / abgelehnt / abgesagt, neue Nachricht von Monica, Erinnerung am Vortag mit Meet-Link
- Nachrichten-E-Mails höchstens eine pro Gespräch alle 30 Minuten

## 5. Stripe (Zahlungen)
1. Stripe-Konto anlegen. Monica ist in Mexiko gemeldet: Konto auf **Mexiko** eröffnen, Auszahlung auf ihr Bankkonto. Preise laufen in **USD**.
   Auszahlung: In den Auszahlungs-Einstellungen Monicas mexikanisches Peso-Konto (z. B. BBVA) mit der 18-stelligen **CLABE** eintragen. Stripe rechnet die USD-Zahlungen in Pesos um und überweist automatisch (Mexiko-Konten können nicht in USD ausgezahlt werden).
2. Erst im **Testmodus** testen: `STRIPE_SECRET_KEY` (sk_test_…) in Railway.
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

## PayPal (einfach, ohne API)
- In Railway `PAYPAL_ME` = PayPal.me-Name (z. B. `dominicb`, ohne https://paypal.me/).
- Dann erscheint bei bestätigten, unbezahlten Terminen, offenen Paketen und auf /abo der Knopf „Mit PayPal zahlen“ (öffnet paypal.me/NAME/BETRAGUSD).
- Nach der Zahlung tippt der Schüler „Ich habe bezahlt“: Monica bzw. Dominic bekommt eine Chat-Nachricht (und E-Mail).
- Freischalten von Hand: Termin im Panel „Als bezahlt markieren“, Abo/Module unter „Zugänge“.
