-- Zahlungen (Stripe) und E-Mail-Benachrichtigungen.

-- Zeitzone des Schülers (für E-Mails in seiner Ortszeit) und Abmeldung von E-Mails
alter table public.profiles
  add column if not exists timezone text,
  add column if not exists email_notifications boolean not null default true;

-- Erinnerung 24 h vorher nur einmal; Stripe-Zahlung zur Buchung
alter table public.bookings
  add column if not exists reminder_sent_at timestamptz,
  add column if not exists stripe_session_id text;

alter table public.packages
  add column if not exists stripe_session_id text;

-- Abos aus Stripe (vom Webhook gepflegt). products: z. B. {portal, med} oder {portalYear, goethe}
create table if not exists public.subscriptions (
  id text primary key, -- Stripe-Abo-ID (sub_…)
  student_id uuid not null references public.profiles (id) on delete cascade,
  status text not null,
  products text[] not null default '{}',
  amount_usd numeric(8, 2),
  interval text, -- month | year
  current_period_end timestamptz,
  cancel_at_period_end boolean not null default false,
  updated_at timestamptz not null default now()
);
create index if not exists subscriptions_student_idx on public.subscriptions (student_id);

alter table public.subscriptions enable row level security;
create policy subscriptions_read on public.subscriptions for select using (student_id = auth.uid() or public.is_admin());
-- Schreiben nur über den Server (Service-Rolle, Webhook)
