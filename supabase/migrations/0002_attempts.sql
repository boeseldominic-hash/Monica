-- Lernplattform: gelöste Übungen und Punkte.
-- Die Übungen selbst liegen als fester Vorrat im Code (src/content/pool), nicht in der Datenbank.

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id text not null,
  level text not null check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  answer text not null,
  correct boolean not null,
  points integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, exercise_id)
);

create index attempts_user_idx on public.attempts (user_id, level, created_at desc);

alter table public.attempts enable row level security;

-- Schüler sehen nur ihre eigenen Versuche; geschrieben wird nur vom Server (Service-Rolle).
create policy "Eigene Versuche lesen" on public.attempts
  for select using (user_id = auth.uid() or public.is_admin());

-- Punktestand pro Nutzer
create view public.user_points with (security_invoker = true) as
  select user_id, coalesce(sum(points), 0)::int as points, count(*)::int as answered,
         count(*) filter (where correct)::int as correct
  from public.attempts
  group by user_id;
