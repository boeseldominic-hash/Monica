-- Lernplattform: generierte Übungen, Versuche und Punkte

create table public.exercises (
  id uuid primary key default gen_random_uuid(),
  level text not null check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  topic text not null,
  kind text not null check (kind in ('choice', 'gap', 'order')),
  -- Aufgabe, Optionen, Lösung, Erklärung (siehe src/lib/exercises/types.ts)
  content jsonb not null,
  -- Fingerabdruck aus Satz und Lösung: dieselbe Übung wird nie zweimal gespeichert
  fingerprint text not null unique,
  locale text not null check (locale in ('es', 'de', 'en')),
  model text,
  created_by uuid references auth.users (id) on delete set null,
  created_at timestamptz not null default now()
);

create index exercises_level_idx on public.exercises (level, created_at desc);

create table public.attempts (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users (id) on delete cascade,
  exercise_id uuid not null references public.exercises (id) on delete cascade,
  answer text not null,
  correct boolean not null,
  points integer not null default 0,
  created_at timestamptz not null default now(),
  unique (user_id, exercise_id)
);

create index attempts_user_idx on public.attempts (user_id, created_at desc);

alter table public.exercises enable row level security;
alter table public.attempts enable row level security;

-- Übungen: nur der Server (Service-Rolle) legt sie an. Lesen darf, wer sie erstellt bekam, und der Admin.
create policy "Eigene Übungen lesen" on public.exercises
  for select using (created_by = auth.uid() or public.is_admin());

-- Versuche: Schüler sehen nur ihre eigenen; geschrieben wird nur vom Server.
create policy "Eigene Versuche lesen" on public.attempts
  for select using (user_id = auth.uid() or public.is_admin());

-- Punktestand pro Nutzer
create view public.user_points with (security_invoker = true) as
  select user_id, coalesce(sum(points), 0)::int as points, count(*)::int as answered,
         count(*) filter (where correct)::int as correct
  from public.attempts
  group by user_id;
