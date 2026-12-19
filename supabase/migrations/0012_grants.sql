-- Neue Supabase-Projekte geben den API-Rollen keine Tabellenrechte mehr automatisch.
-- Ohne diese Rechte scheitert jede Abfrage mit "permission denied" (42501), z. B. das Laden
-- des eigenen Profils, und Admins sehen deshalb nicht ihr Panel.
-- Wer welche Zeile sehen oder ändern darf, regelt weiterhin RLS (auf allen Tabellen aktiv).

grant usage on schema public to anon, authenticated, service_role;

grant select, insert, update, delete on all tables in schema public to anon, authenticated;
grant all on all tables in schema public to service_role;
grant usage, select on all sequences in schema public to anon, authenticated, service_role;

-- Auch für Tabellen, die spätere Migrationen anlegen.
alter default privileges in schema public
  grant select, insert, update, delete on tables to anon, authenticated;
alter default privileges in schema public
  grant all on tables to service_role;
alter default privileges in schema public
  grant usage, select on sequences to anon, authenticated, service_role;
