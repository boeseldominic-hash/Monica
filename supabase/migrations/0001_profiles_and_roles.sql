-- Grundgerüst für Konten und Rollen: Besucher (kein Konto), Schüler, Admin (Monica)

create type public.user_role as enum ('student', 'admin');

create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  email text,
  full_name text,
  role public.user_role not null default 'student',
  preferred_locale text not null default 'es' check (preferred_locale in ('es', 'de', 'en')),
  level text check (level in ('A1', 'A2', 'B1', 'B2', 'C1', 'C2')),
  -- Bis wann Lernportal und Archiv freigeschaltet sind (Abo oder laufendes Paket).
  -- Wird später vom Stripe-Webhook gesetzt.
  portal_access_until timestamptz,
  stripe_customer_id text unique,
  created_at timestamptz not null default now()
);

alter table public.profiles enable row level security;

-- Hilfsfunktion: ist der aktuelle Nutzer Admin? (security definer umgeht RLS-Rekursion)
create or replace function public.is_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (select 1 from public.profiles where id = auth.uid() and role = 'admin');
$$;

create policy "Eigenes Profil lesen" on public.profiles
  for select using (auth.uid() = id or public.is_admin());

-- Schüler dürfen nur Name und Sprache ändern, nicht Rolle oder Zugang.
create policy "Eigenes Profil ändern" on public.profiles
  for update using (auth.uid() = id)
  with check (
    auth.uid() = id
    and role = (select role from public.profiles where id = auth.uid())
    and portal_access_until is not distinct from (select portal_access_until from public.profiles where id = auth.uid())
    and stripe_customer_id is not distinct from (select stripe_customer_id from public.profiles where id = auth.uid())
  );

create policy "Admin verwaltet alle Profile" on public.profiles
  for all using (public.is_admin()) with check (public.is_admin());

-- Neues Konto -> Profil mit Rolle Schüler anlegen
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, email, full_name)
  values (new.id, new.email, new.raw_user_meta_data ->> 'full_name');
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- Monica zur Admin machen (nach ihrer ersten Anmeldung im SQL-Editor ausführen):
-- update public.profiles set role = 'admin' where email = '<monicas-email>';
