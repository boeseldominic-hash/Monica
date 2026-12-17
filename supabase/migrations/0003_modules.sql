-- Zusatzmodule: Medizin, Technik, Recht (je 5 USD/Monat) und Goethe-Vorbereitung (10 USD/Monat),
-- nur zusätzlich zum Plattform-Abo. Zugang über ein Ablaufdatum je Modul (später von Stripe gesetzt).

alter table public.profiles
  add column if not exists module_access jsonb not null default '{}'::jsonb;
comment on column public.profiles.module_access is
  'Ablaufdatum je Modul, z. B. {"med": "2027-01-31T00:00:00Z", "goethe": "…"}';

-- Übungsbereiche der Module in der Tabelle der Versuche erlauben
alter table public.attempts drop constraint if exists attempts_level_check;
alter table public.attempts add constraint attempts_level_check check (level in (
  'A1', 'A2', 'B1', 'B2', 'C1', 'C2',
  'MED', 'TECH', 'JUR',
  'G-A1', 'G-A2', 'G-B1', 'G-B2', 'G-C1', 'G-C2'
));
