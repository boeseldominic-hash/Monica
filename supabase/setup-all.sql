-- Alle Migrationen 0001 bis 0013 in einer Datei, für den Supabase SQL-Editor (einmal ausführen auf leerer Datenbank).
-- Erzeugt aus supabase/migrations/*.sql. Neue Migrationen danach einzeln ausführen.

-- ════════ 0001_profiles_and_roles.sql ════════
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

-- ════════ 0002_attempts.sql ════════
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

-- ════════ 0003_modules.sql ════════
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

-- ════════ 0004_booking.sql ════════
-- Eigene Terminbuchung (ersetzt Cal.com): Wochenzeiten, gesperrte Tage, Buchungen, Stundenguthaben.
-- Zeiten der Lehrenden gelten in ihrer Zeitzone (Standard: America/Mexico_City).

create extension if not exists btree_gist;

-- Zeitraum einer Buchung. Als IMMUTABLE markiert, damit er in der Ausschluss-Regel unten erlaubt ist
-- (timestamptz + Minuten hängt nicht von der Zeitzone ab; make_interval direkt im Index lehnt Postgres ab).
create or replace function public.booking_range(p_start timestamptz, p_minutes integer)
returns tstzrange language sql immutable parallel safe as $$
  select tstzrange(p_start, p_start + p_minutes * interval '1 minute')
$$;

create type public.teacher as enum ('monica', 'dominic');
create type public.booking_kind as enum ('trial', 'lesson', 'native');
create type public.booking_status as enum ('requested', 'confirmed', 'declined', 'cancelled', 'done', 'no_show');

-- Einstellungen je Lehrperson (fester Google-Meet-Link, Zeitzone, Vorlauf)
create table public.teacher_settings (
  teacher public.teacher primary key,
  timezone text not null default 'America/Mexico_City',
  meet_link text,
  lead_hours integer not null default 12 check (lead_hours between 0 and 168),
  horizon_days integer not null default 92 check (horizon_days between 1 and 200)
);
insert into public.teacher_settings (teacher) values ('monica'), ('dominic');

-- Wiederkehrende Wochenzeiten (0 = Sonntag … 6 = Samstag)
create table public.availability_rules (
  id uuid primary key default gen_random_uuid(),
  teacher public.teacher not null,
  weekday smallint not null check (weekday between 0 and 6),
  start_time time not null,
  end_time time not null,
  check (end_time > start_time)
);

-- Gesperrte Tage (Urlaub, Feiertage)
create table public.blocked_days (
  teacher public.teacher not null,
  day date not null,
  note text,
  primary key (teacher, day)
);

-- Auszeiten (Urlaub, Arzttermin …): ganze Tage oder einzelne Stunden; in dieser Zeit kann niemand buchen.
create table public.time_off (
  id uuid primary key default gen_random_uuid(),
  teacher public.teacher not null,
  starts_at timestamptz not null,
  ends_at timestamptz not null,
  note text,
  created_at timestamptz not null default now(),
  check (ends_at > starts_at)
);
create index time_off_teacher_idx on public.time_off (teacher, starts_at);

-- Stundenpakete (5er 110 USD, 6 Monate gültig; 10er 200 USD, 12 Monate gültig)
create table public.packages (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  size integer not null check (size in (5, 10)),
  price_usd numeric(8, 2) not null,
  paid boolean not null default false,
  valid_until timestamptz not null,
  created_at timestamptz not null default now()
);
create index packages_student_idx on public.packages (student_id);

create table public.bookings (
  id uuid primary key default gen_random_uuid(),
  -- verweist auf profiles, damit die Übersicht Name und E-Mail mitladen kann
  student_id uuid not null references public.profiles (id) on delete cascade,
  teacher public.teacher not null,
  kind public.booking_kind not null,
  starts_at timestamptz not null,
  minutes integer not null check (minutes in (30, 60, 90)),
  status public.booking_status not null default 'requested',
  price_usd numeric(8, 2) not null,
  paid_with_credit boolean not null default false,
  paid boolean not null default false,
  note text,
  -- gehört zu einem Paket (Bezahlung läuft über das Paket)
  package_id uuid references public.packages (id) on delete set null,
  created_at timestamptz not null default now(),
  cancelled_at timestamptz,
  -- Keine zwei aktiven Buchungen, die sich bei derselben Lehrperson überschneiden
  exclude using gist (
    teacher with =,
    public.booking_range(starts_at, minutes) with &&
  ) where (status in ('requested', 'confirmed'))
);
create index bookings_student_idx on public.bookings (student_id, starts_at desc);
create index bookings_teacher_idx on public.bookings (teacher, starts_at);

-- Stundenguthaben aus Paketen (5er/10er); +n beim Kauf, -1 pro gebuchter Stunde, +1 bei rechtzeitiger Absage
create table public.lesson_credits (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references auth.users (id) on delete cascade,
  delta integer not null,
  reason text not null,
  valid_until timestamptz,
  booking_id uuid references public.bookings (id) on delete set null,
  created_at timestamptz not null default now()
);
create index lesson_credits_student_idx on public.lesson_credits (student_id);

alter table public.teacher_settings enable row level security;
alter table public.availability_rules enable row level security;
alter table public.blocked_days enable row level security;
alter table public.bookings enable row level security;
alter table public.lesson_credits enable row level security;
alter table public.packages enable row level security;
alter table public.time_off enable row level security;
create policy "Auszeiten verwalten" on public.time_off for all using (public.is_admin()) with check (public.is_admin());
create policy "Eigene Pakete lesen" on public.packages for select using (student_id = auth.uid() or public.is_admin());
create policy "Pakete verwalten" on public.packages for all using (public.is_admin()) with check (public.is_admin());

-- Zeiten sind öffentlich lesbar (für die Buchungsseite), ändern darf nur der Admin.
create policy "Zeiten lesen" on public.availability_rules for select using (true);
create policy "Zeiten verwalten" on public.availability_rules for all using (public.is_admin()) with check (public.is_admin());
create policy "Sperrtage lesen" on public.blocked_days for select using (true);
create policy "Sperrtage verwalten" on public.blocked_days for all using (public.is_admin()) with check (public.is_admin());
create policy "Einstellungen verwalten" on public.teacher_settings for all using (public.is_admin()) with check (public.is_admin());

-- Buchungen: Schüler sehen nur ihre eigenen; anlegen und absagen nur über die Funktionen unten.
create policy "Eigene Buchungen lesen" on public.bookings for select using (student_id = auth.uid() or public.is_admin());
create policy "Buchungen verwalten" on public.bookings for all using (public.is_admin()) with check (public.is_admin());
create policy "Eigenes Guthaben lesen" on public.lesson_credits for select using (student_id = auth.uid() or public.is_admin());
create policy "Guthaben verwalten" on public.lesson_credits for all using (public.is_admin()) with check (public.is_admin());

-- Belegte Zeiten ohne Personendaten (für die Buchungsseite)
create or replace function public.busy_slots(p_teacher public.teacher, p_from timestamptz, p_to timestamptz)
returns table (starts_at timestamptz, minutes integer)
language sql stable security definer set search_path = public as $$
  select starts_at, minutes from public.bookings
  where teacher = p_teacher and status in ('requested', 'confirmed')
    and starts_at < p_to and starts_at + make_interval(mins => minutes) > p_from
  union all
  -- Auszeiten erscheinen nur als belegte Zeit, ohne Grund
  select starts_at, (extract(epoch from ends_at - starts_at) / 60)::int from public.time_off
  where teacher = p_teacher and starts_at < p_to and ends_at > p_from;
$$;

-- Aktuelles Guthaben (nur noch gültige Gutschriften)
create or replace function public.credit_balance(p_student uuid)
returns integer language sql stable security definer set search_path = public as $$
  select coalesce(sum(delta), 0)::int from public.lesson_credits
  where student_id = p_student and (p_student = auth.uid() or public.is_admin())
    and (valid_until is null or valid_until > now());
$$;

-- Termin anfragen. Prüft Wochenzeiten, Sperrtage, Vorlauf und Überschneidung.
create or replace function public.request_booking(p_kind public.booking_kind, p_starts_at timestamptz, p_note text default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_teacher public.teacher := case when p_kind = 'native' then 'dominic'::public.teacher else 'monica'::public.teacher end;
  v_minutes integer := case when p_kind = 'trial' then 30 else 60 end;
  v_price numeric := public.effective_price(p_kind::text, auth.uid()); -- Preise/Rabatte: Migration 0006
  v_set public.teacher_settings;
  v_local timestamp;
  v_end time;
  v_credit boolean := false;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  select * into v_set from public.teacher_settings where teacher = v_teacher;
  if p_starts_at < now() + make_interval(hours => v_set.lead_hours) then raise exception 'too_soon'; end if;
  if p_starts_at > now() + make_interval(days => v_set.horizon_days) then raise exception 'too_far'; end if;
  if p_kind = 'trial' and exists (select 1 from public.bookings where student_id = auth.uid() and kind = 'trial' and status not in ('declined', 'cancelled')) then
    raise exception 'trial_used';
  end if;
  v_local := p_starts_at at time zone v_set.timezone;
  v_end := (v_local + make_interval(mins => v_minutes))::time;
  if exists (select 1 from public.blocked_days where teacher = v_teacher and day = v_local::date) then raise exception 'unavailable'; end if;
  if exists (select 1 from public.time_off where teacher = v_teacher and starts_at < p_starts_at + make_interval(mins => v_minutes) and ends_at > p_starts_at) then
    raise exception 'unavailable';
  end if;
  if not exists (
    select 1 from public.availability_rules
    where teacher = v_teacher and weekday = extract(dow from v_local)
      and start_time <= v_local::time and end_time >= v_end and v_end > v_local::time
  ) then raise exception 'unavailable'; end if;
  -- Normale Stunden mit Monica werden aus dem Paket-Guthaben bezahlt, wenn vorhanden.
  if p_kind = 'lesson' and public.credit_balance(auth.uid()) > 0 then v_credit := true; end if;
  insert into public.bookings (student_id, teacher, kind, starts_at, minutes, price_usd, paid_with_credit, paid, note)
  values (auth.uid(), v_teacher, p_kind, p_starts_at, v_minutes, v_price, v_credit, v_credit, p_note)
  returning id into v_id;
  if v_credit then
    insert into public.lesson_credits (student_id, delta, reason, booking_id) values (auth.uid(), -1, 'booking', v_id);
  end if;
  return v_id;
exception when exclusion_violation then raise exception 'taken';
end;
$$;

-- Paket anfragen und gleich 1 bis alle Stunden einplanen (alles oder nichts).
-- Nicht eingeplante Stunden werden als Guthaben gutgeschrieben und können später gebucht werden.
create or replace function public.request_package(p_size integer, p_starts timestamptz[], p_note text default null)
returns uuid
language plpgsql security definer set search_path = public as $$
declare
  v_set public.teacher_settings;
  v_pkg uuid;
  v_valid timestamptz := now() + case when p_size = 10 then interval '12 months' else interval '6 months' end;
  v_price numeric := public.effective_price('pack' || p_size, auth.uid()); -- Preise/Rabatte: Migration 0006
  v_start timestamptz;
  v_local timestamp;
  v_end time;
  v_id uuid;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  if p_size not in (5, 10) then raise exception 'invalid'; end if;
  if coalesce(array_length(p_starts, 1), 0) < 1 or array_length(p_starts, 1) > p_size then raise exception 'invalid'; end if;
  select * into v_set from public.teacher_settings where teacher = 'monica';
  insert into public.packages (student_id, size, price_usd, valid_until) values (auth.uid(), p_size, v_price, v_valid) returning id into v_pkg;
  foreach v_start in array p_starts loop
    if v_start < now() + make_interval(hours => v_set.lead_hours) then raise exception 'too_soon'; end if;
    if v_start > least(v_valid, now() + make_interval(days => v_set.horizon_days)) then raise exception 'too_far'; end if;
    v_local := v_start at time zone v_set.timezone;
    v_end := (v_local + interval '60 minutes')::time;
    if exists (select 1 from public.blocked_days where teacher = 'monica' and day = v_local::date)
      or exists (select 1 from public.time_off where teacher = 'monica' and starts_at < v_start + interval '60 minutes' and ends_at > v_start)
      or not exists (
        select 1 from public.availability_rules
        where teacher = 'monica' and weekday = extract(dow from v_local)
          and start_time <= v_local::time and end_time >= v_end and v_end > v_local::time
      ) then raise exception 'unavailable'; end if;
    insert into public.bookings (student_id, teacher, kind, starts_at, minutes, price_usd, package_id, note)
    values (auth.uid(), 'monica', 'lesson', v_start, 60, v_price / p_size, v_pkg, p_note) returning id into v_id;
  end loop;
  if array_length(p_starts, 1) < p_size then
    insert into public.lesson_credits (student_id, delta, reason, valid_until)
    values (auth.uid(), p_size - array_length(p_starts, 1), 'package', v_valid);
  end if;
  return v_pkg;
exception when exclusion_violation then raise exception 'taken';
end;
$$;

-- Absagen: bis 24 Stunden vorher kostenlos (Guthaben zurück), danach nicht mehr über die Seite.
create or replace function public.cancel_booking(p_id uuid)
returns void
language plpgsql security definer set search_path = public as $$
declare v public.bookings;
begin
  select * into v from public.bookings where id = p_id and student_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if v.status not in ('requested', 'confirmed') then raise exception 'not_active'; end if;
  if v.starts_at < now() + interval '24 hours' then raise exception 'too_late'; end if;
  update public.bookings set status = 'cancelled', cancelled_at = now() where id = p_id;
  -- Paket- oder Guthabenstunde: Stunde zurück aufs Guthaben (gültig wie das Paket)
  if v.paid_with_credit or v.package_id is not null then
    insert into public.lesson_credits (student_id, delta, reason, booking_id, valid_until)
    values (v.student_id, 1, 'refund', p_id, (select valid_until from public.packages where id = v.package_id));
  end if;
end;
$$;

revoke all on function public.request_booking(public.booking_kind, timestamptz, text) from public, anon;
grant execute on function public.request_booking(public.booking_kind, timestamptz, text) to authenticated;
revoke all on function public.request_package(integer, timestamptz[], text) from public, anon;
grant execute on function public.request_package(integer, timestamptz[], text) to authenticated;
revoke all on function public.cancel_booking(uuid) from public, anon;
grant execute on function public.cancel_booking(uuid) to authenticated;
grant execute on function public.busy_slots(public.teacher, timestamptz, timestamptz) to anon, authenticated;
revoke all on function public.credit_balance(uuid) from public, anon;
grant execute on function public.credit_balance(uuid) to authenticated;

-- Startwerte für die Wochenzeiten (Monica kann sie im Admin-Bereich ändern)
insert into public.availability_rules (teacher, weekday, start_time, end_time) values
  ('monica', 1, '09:00', '13:00'), ('monica', 1, '16:00', '19:00'),
  ('monica', 2, '09:00', '13:00'), ('monica', 2, '16:00', '19:00'),
  ('monica', 3, '09:00', '13:00'), ('monica', 3, '16:00', '19:00'),
  ('monica', 4, '09:00', '13:00'), ('monica', 4, '16:00', '19:00'),
  ('monica', 5, '09:00', '13:00'),
  ('dominic', 6, '10:00', '13:00');

-- ════════ 0005_chat.sql ════════
-- Nachrichten zwischen Schülern und Monica. Ein Gespräch je Schüler (student_id);
-- Schüler sehen nur ihr eigenes Gespräch, Monica (Admin) sieht alle.

create table public.messages (
  id uuid primary key default gen_random_uuid(),
  student_id uuid not null references public.profiles (id) on delete cascade,
  from_admin boolean not null default false,
  sender_id uuid not null default auth.uid() references public.profiles (id) on delete set null,
  body text not null check (char_length(btrim(body)) between 1 and 2000),
  created_at timestamptz not null default now(),
  read_at timestamptz
);
create index messages_student_idx on public.messages (student_id, created_at);
create index messages_unread_idx on public.messages (student_id) where read_at is null;

alter table public.messages enable row level security;

create policy "Eigenes Gespräch lesen" on public.messages for select
  using (student_id = auth.uid() or public.is_admin());

-- Schüler schreiben nur in ihr eigenes Gespräch und nie als Monica
create policy "Als Schüler schreiben" on public.messages for insert
  with check (student_id = auth.uid() and from_admin = false and sender_id = auth.uid());

-- Monica schreibt jedem, der ihr geschrieben oder bei ihr gebucht hat
create policy "Als Monica schreiben" on public.messages for insert
  with check (
    public.is_admin() and from_admin = true and sender_id = auth.uid()
    and (
      exists (select 1 from public.messages m where m.student_id = messages.student_id)
      or exists (select 1 from public.bookings b where b.student_id = messages.student_id)
    )
  );

-- Gelesen markieren: nur die Nachrichten der Gegenseite, nur das Feld read_at
create or replace function public.mark_chat_read(p_student uuid)
returns void language sql security definer set search_path = public as $$
  update public.messages
     set read_at = now()
   where student_id = p_student
     and read_at is null
     and (
       (public.is_admin() and from_admin = false)
       or (p_student = auth.uid() and from_admin = true)
     );
$$;

-- Postfach für Monica: alle Schüler mit Gespräch oder Buchung, neueste zuerst
create or replace function public.chat_inbox()
returns table (student_id uuid, full_name text, email text, level text, last_body text, last_at timestamptz, last_from_admin boolean, unread integer, has_booking boolean)
language sql stable security definer set search_path = public as $$
  select p.id, p.full_name, u.email::text, p.level,
         lm.body, lm.created_at, lm.from_admin,
         coalesce((select count(*)::int from public.messages x where x.student_id = p.id and x.from_admin = false and x.read_at is null), 0),
         exists (select 1 from public.bookings b where b.student_id = p.id)
    from public.profiles p
    join auth.users u on u.id = p.id
    left join lateral (select m.body, m.created_at, m.from_admin from public.messages m where m.student_id = p.id order by m.created_at desc limit 1) lm on true
   where public.is_admin()
     and p.role = 'student'
     and (lm.created_at is not null or exists (select 1 from public.bookings b where b.student_id = p.id))
   order by lm.created_at desc nulls last, p.full_name;
$$;

-- Ungelesene Nachrichten für die Navigation (Schüler: von Monica; Monica: von allen Schülern)
create or replace function public.chat_unread()
returns integer language sql stable security definer set search_path = public as $$
  select count(*)::int from public.messages
   where read_at is null
     and ((public.is_admin() and from_admin = false) or (student_id = auth.uid() and from_admin = true));
$$;

-- Live-Aktualisierung über Supabase Realtime
alter publication supabase_realtime add table public.messages;

-- ════════ 0006_pricing.sql ════════
-- Preise und Rabatte (Monica ändert sie unter /admin/preise): Stunden, Plattform-Abo (Monat/Jahr) und Zusatzmodule.
-- Für Abos (später Stripe) liefert effective_price den Preis mit Rabatt.
-- Ohne Eintrag gelten die Standardpreise in public.effective_price.

create table if not exists public.prices (
  product text primary key check (product in ('trial', 'lesson', 'pack5', 'pack10', 'native', 'portal', 'portalYear', 'med', 'tech', 'jur', 'goethe')),
  price_usd numeric(8, 2) not null check (price_usd >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists public.discounts (
  id uuid primary key default gen_random_uuid(),
  student_id uuid references public.profiles (id) on delete cascade, -- null = für alle
  percent integer not null check (percent between 1 and 100),
  products text[] not null default array['trial', 'lesson', 'pack5', 'pack10', 'native', 'portal', 'portalYear', 'med', 'tech', 'jur', 'goethe'],
  valid_until date, -- null = unbefristet, sonst gilt der Rabatt bis einschließlich
  note text,
  created_at timestamptz not null default now()
);
create index if not exists discounts_student_idx on public.discounts (student_id);

alter table public.prices enable row level security;
alter table public.discounts enable row level security;

-- Preise sind öffentlich; ändern darf nur Monica.
create policy prices_read on public.prices for select using (true);
create policy prices_admin on public.prices for all using (public.is_admin()) with check (public.is_admin());
-- Rabatte für alle sieht jeder, eigene Rabatte sieht der Schüler; Monica sieht und ändert alle.
create policy discounts_read on public.discounts for select using (student_id is null or student_id = auth.uid() or public.is_admin());
create policy discounts_admin on public.discounts for all using (public.is_admin()) with check (public.is_admin());

-- Endpreis eines Angebots für einen Schüler: Grundpreis minus höchster gültiger Rabatt.
create or replace function public.effective_price(p_product text, p_student uuid)
returns numeric
language sql stable security definer set search_path = public as $$
  select round(
    coalesce(
      (select price_usd from public.prices where product = p_product),
      case p_product when 'trial' then 10 when 'lesson' then 25 when 'pack5' then 110 when 'pack10' then 200 when 'native' then 35
        when 'portal' then 10 when 'portalYear' then 90 when 'goethe' then 10 when 'med' then 5 when 'tech' then 5 when 'jur' then 5 end
    ) * (1 - coalesce((
      select max(percent) from public.discounts
      where p_product = any (products)
        and (student_id is null or student_id = p_student)
        and (valid_until is null or valid_until >= (now() at time zone 'America/Mexico_City')::date)
    ), 0) / 100.0),
  2);
$$;

-- ════════ 0007_payments_notifications.sql ════════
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

-- ════════ 0008_vocab_streak.sql ════════
-- Vokabeltrainer (Wiederholung in wachsenden Abständen) und Lerntage für die Lernserie.

create table public.vocab_cards (
  user_id uuid not null references auth.users (id) on delete cascade,
  word text not null,               -- deutsches Wort, klein geschrieben (Schlüssel)
  box smallint not null default 0 check (box between 0 and 6),
  due date not null,
  right_count integer not null default 0,
  wrong_count integer not null default 0,
  last_at timestamptz not null default now(),
  primary key (user_id, word)
);

alter table public.vocab_cards enable row level security;
create policy "Eigene Vokabeln lesen" on public.vocab_cards for select using (user_id = auth.uid() or public.is_admin());
create policy "Eigene Vokabeln anlegen" on public.vocab_cards for insert with check (user_id = auth.uid());
create policy "Eigene Vokabeln ändern" on public.vocab_cards for update using (user_id = auth.uid()) with check (user_id = auth.uid());

-- Tage mit Vokabel-Wiederholung (Übungstage stehen schon in attempts). Tag nach Ortszeit des Schülers.
create table public.study_days (
  user_id uuid not null references auth.users (id) on delete cascade,
  day date not null,
  primary key (user_id, day)
);

alter table public.study_days enable row level security;
create policy "Eigene Lerntage lesen" on public.study_days for select using (user_id = auth.uid() or public.is_admin());
create policy "Eigene Lerntage anlegen" on public.study_days for insert with check (user_id = auth.uid());

-- ════════ 0009_referrals.sql ════════
-- Empfehlungsprogramm (Dominic 2026-12-18):
-- Freund bekommt die Probestunde gratis, Werber 1 Stunde Guthaben (25 USD),
-- sobald der Freund zum ersten Mal wirklich bezahlt. Guthaben 12 Monate gültig, nie bar.
-- Höchstens 10 Belohnungen pro Werber und Jahr. Kein Selbst-Werben (gleiche Person oder gleiche Karte).
-- Alle Schreibzugriffe laufen über die Funktionen unten (security definer), nie direkt.

-- Persönlicher Code pro Schüler (wird erst vergeben, wenn er selbst bezahlt hat)
create table if not exists public.referral_codes (
  user_id uuid primary key references public.profiles (id) on delete cascade,
  code text not null unique check (code ~ '^[A-Z0-9]{4,12}$'),
  created_at timestamptz not null default now()
);

-- Wer wurde von wem geworben (jede Person höchstens einmal)
create table if not exists public.referrals (
  referred_id uuid primary key references public.profiles (id) on delete cascade,
  referrer_id uuid not null references public.profiles (id) on delete cascade,
  status text not null default 'pending' check (status in ('pending', 'rewarded', 'void')),
  void_reason text,
  credit_id uuid references public.lesson_credits (id) on delete set null,
  created_at timestamptz not null default now(),
  rewarded_at timestamptz,
  check (referred_id <> referrer_id)
);
create index if not exists referrals_referrer_idx on public.referrals (referrer_id);

-- Fingerabdrücke der Zahlungskarten (von Stripe), nur für die Prüfung "gleiche Karte"
create table if not exists public.card_fingerprints (
  user_id uuid not null references public.profiles (id) on delete cascade,
  fingerprint text not null,
  created_at timestamptz not null default now(),
  primary key (user_id, fingerprint)
);

alter table public.referral_codes enable row level security;
alter table public.referrals enable row level security;
alter table public.card_fingerprints enable row level security;
create policy "Eigenen Code lesen" on public.referral_codes for select using (user_id = auth.uid() or public.is_admin());
create policy "Codes verwalten" on public.referral_codes for all using (public.is_admin()) with check (public.is_admin());
create policy "Eigene Empfehlungen lesen" on public.referrals for select using (referrer_id = auth.uid() or referred_id = auth.uid() or public.is_admin());
create policy "Empfehlungen verwalten" on public.referrals for all using (public.is_admin()) with check (public.is_admin());
create policy "Karten nur Admin" on public.card_fingerprints for select using (public.is_admin());

-- Hat diese Person schon einmal wirklich bezahlt? (Stunde ohne Guthaben, Paket oder Abo)
create or replace function public.has_paid(p_user uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bookings where student_id = p_user and paid and not paid_with_credit and package_id is null and price_usd > 0)
      or exists (select 1 from public.packages where student_id = p_user and paid)
      or exists (select 1 from public.subscriptions where student_id = p_user and status in ('active', 'trialing', 'past_due'));
$$;

-- Eigenen Code holen; legt ihn beim ersten Mal an, aber nur wenn man selbst schon bezahlt hat.
-- Gibt null zurück, solange man noch nicht werben darf.
create or replace function public.my_referral_code()
returns text language plpgsql security definer set search_path = public as $$
declare
  v_code text;
  v_name text;
  v_try int := 0;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  select code into v_code from public.referral_codes where user_id = auth.uid();
  if v_code is not null then return v_code; end if;
  if not (public.has_paid(auth.uid()) or public.is_admin()) then return null; end if;
  -- Code aus Vorname (bis 5 Buchstaben, ohne Akzente) + 2 Ziffern, z. B. LAURA25
  select upper(regexp_replace(translate(coalesce(split_part(full_name, ' ', 1), ''), 'áéíóúüñÁÉÍÓÚÜÑ', 'aeiouunAEIOUUN'), '[^A-Za-z]', '', 'g'))
    into v_name from public.profiles where id = auth.uid();
  v_name := left(coalesce(nullif(v_name, ''), 'AMIGO'), 5);
  loop
    v_try := v_try + 1;
    v_code := v_name || lpad((floor(random() * 100))::int::text, 2, '0');
    if v_try > 20 then v_code := v_name || upper(substr(md5(random()::text), 1, 4)); end if;
    begin
      insert into public.referral_codes (user_id, code) values (auth.uid(), v_code);
      return v_code;
    exception when unique_violation then
      if v_try > 40 then raise; end if;
    end;
  end loop;
end;
$$;

-- Code einlösen (beim Login über den Link oder per Eingabe bei der Buchung).
-- Ergebnis: 'ok', 'invalid', 'self', 'already', 'not_new'
create or replace function public.claim_referral(p_code text)
returns text language plpgsql security definer set search_path = public as $$
declare v_ref uuid;
begin
  if auth.uid() is null then raise exception 'login_required'; end if;
  select user_id into v_ref from public.referral_codes where code = upper(trim(p_code));
  if v_ref is null then return 'invalid'; end if;
  if v_ref = auth.uid() then return 'self'; end if;
  if exists (select 1 from public.referrals where referred_id = auth.uid()) then return 'already'; end if;
  -- Nur echte Neukunden: noch nie bezahlt und noch keine Probestunde
  if public.has_paid(auth.uid())
    or exists (select 1 from public.bookings where student_id = auth.uid() and kind = 'trial' and status not in ('declined', 'cancelled')) then
    return 'not_new';
  end if;
  insert into public.referrals (referred_id, referrer_id) values (auth.uid(), v_ref);
  return 'ok';
end;
$$;

-- Probestunde gratis für Geworbene: Preisfunktion aus 0006 erweitern
create or replace function public.effective_price(p_product text, p_student uuid)
returns numeric
language sql stable security definer set search_path = public as $$
  select case
    when p_product = 'trial' and p_student is not null
      and exists (select 1 from public.referrals where referred_id = p_student and status <> 'void') then 0
    else round(
      coalesce(
        (select price_usd from public.prices where product = p_product),
        case p_product when 'trial' then 10 when 'lesson' then 25 when 'pack5' then 110 when 'pack10' then 200 when 'native' then 35
          when 'portal' then 10 when 'portalYear' then 90 when 'goethe' then 10 when 'med' then 5 when 'tech' then 5 when 'jur' then 5 end
      ) * (1 - coalesce((
        select max(percent) from public.discounts
        where p_product = any (products)
          and (student_id is null or student_id = p_student)
          and (valid_until is null or valid_until >= (now() at time zone 'America/Mexico_City')::date)
      ), 0) / 100.0),
    2)
  end;
$$;

-- Buchungen zum Preis 0 (gratis Probestunde) gelten sofort als bezahlt
create or replace function public.free_booking_is_paid()
returns trigger language plpgsql as $$
begin
  if new.price_usd = 0 then new.paid := true; end if;
  return new;
end;
$$;
drop trigger if exists bookings_free_paid on public.bookings;
create trigger bookings_free_paid before insert on public.bookings for each row execute function public.free_booking_is_paid();

-- Belohnung prüfen und gutschreiben. Wird von den Triggern unten nach jeder Zahlung aufgerufen.
create or replace function public.referral_reward(p_student uuid)
returns void language plpgsql security definer set search_path = public as $$
declare
  r public.referrals;
  v_credit uuid;
begin
  select * into r from public.referrals where referred_id = p_student and status = 'pending' for update;
  if not found or not public.has_paid(p_student) then return; end if;
  -- gleiche Zahlungskarte wie der Werber -> keine Belohnung
  if exists (
    select 1 from public.card_fingerprints a join public.card_fingerprints b on a.fingerprint = b.fingerprint
    where a.user_id = p_student and b.user_id = r.referrer_id
  ) then
    update public.referrals set status = 'void', void_reason = 'same_card' where referred_id = p_student;
    return;
  end if;
  -- höchstens 10 Belohnungen pro Werber in 12 Monaten
  if (select count(*) from public.referrals where referrer_id = r.referrer_id and status = 'rewarded' and rewarded_at > now() - interval '12 months') >= 10 then
    update public.referrals set status = 'void', void_reason = 'limit' where referred_id = p_student;
    return;
  end if;
  insert into public.lesson_credits (student_id, delta, reason, valid_until)
  values (r.referrer_id, 1, 'referral', now() + interval '12 months') returning id into v_credit;
  update public.referrals set status = 'rewarded', rewarded_at = now(), credit_id = v_credit where referred_id = p_student;
end;
$$;

create or replace function public.referral_after_payment()
returns trigger language plpgsql security definer set search_path = public as $$
begin
  perform public.referral_reward(new.student_id);
  return new;
end;
$$;
drop trigger if exists bookings_referral on public.bookings;
create trigger bookings_referral after update of paid on public.bookings
  for each row when (new.paid and not old.paid and new.price_usd > 0 and not new.paid_with_credit)
  execute function public.referral_after_payment();
drop trigger if exists packages_referral on public.packages;
create trigger packages_referral after update of paid on public.packages
  for each row when (new.paid and not old.paid)
  execute function public.referral_after_payment();
drop trigger if exists subscriptions_referral on public.subscriptions;
create trigger subscriptions_referral after insert or update of status on public.subscriptions
  for each row when (new.status in ('active', 'trialing', 'past_due'))
  execute function public.referral_after_payment();

-- Monica: Belohnung zurücknehmen (z. B. nach Rückerstattung). Nimmt die Gutschrift wieder weg.
create or replace function public.void_referral(p_referred uuid, p_reason text default 'refund')
returns void language plpgsql security definer set search_path = public as $$
declare r public.referrals;
begin
  if not public.is_admin() then raise exception 'forbidden'; end if;
  select * into r from public.referrals where referred_id = p_referred for update;
  if not found then raise exception 'not_found'; end if;
  if r.status = 'rewarded' then
    insert into public.lesson_credits (student_id, delta, reason, valid_until)
    values (r.referrer_id, -1, 'referral_void', (select valid_until from public.lesson_credits where id = r.credit_id));
  end if;
  update public.referrals set status = 'void', void_reason = p_reason where referred_id = p_referred;
end;
$$;

revoke all on function public.has_paid(uuid) from public, anon, authenticated;
revoke all on function public.referral_reward(uuid) from public, anon, authenticated;
revoke all on function public.my_referral_code() from public, anon;
grant execute on function public.my_referral_code() to authenticated;
revoke all on function public.claim_referral(text) from public, anon;
grant execute on function public.claim_referral(text) to authenticated;
revoke all on function public.void_referral(uuid, text) from public, anon;
grant execute on function public.void_referral(uuid, text) to authenticated;

-- ════════ 0010_chat_dominic.sql ════════
-- Chat auch mit Dominic: Schüler können ihm schreiben (vor der Buchung über die Buchungsseite, danach über "Mensajes").
-- Je Schüler gibt es jetzt bis zu zwei Gespräche (teacher = 'monica' oder 'dominic').
-- Dominic antwortet über Monicas Panel (Admin-Konto); seine Nachrichten haben from_admin = true und teacher = 'dominic'.

alter table public.messages add column if not exists teacher public.teacher not null default 'monica';
create index if not exists messages_thread_idx on public.messages (student_id, teacher, created_at);

-- Hat dieser Schüler eine (nicht abgelehnte) Stunde bei Dominic?
create or replace function public.has_dominic_booking(p_student uuid)
returns boolean language sql stable security definer set search_path = public as $$
  select exists (select 1 from public.bookings where student_id = p_student and teacher = 'dominic' and status <> 'declined');
$$;
revoke all on function public.has_dominic_booking(uuid) from public, anon;
grant execute on function public.has_dominic_booking(uuid) to authenticated;

drop policy if exists "Als Schüler schreiben" on public.messages;
create policy "Als Schüler schreiben" on public.messages for insert
  with check (student_id = auth.uid() and from_admin = false and sender_id = auth.uid());

drop policy if exists "Als Monica schreiben" on public.messages;
create policy "Als Monica schreiben" on public.messages for insert
  with check (
    public.is_admin() and from_admin = true and sender_id = auth.uid()
    and (
      exists (select 1 from public.messages m where m.student_id = messages.student_id and m.teacher = messages.teacher)
      or (messages.teacher = 'monica' and exists (select 1 from public.bookings b where b.student_id = messages.student_id))
      or (messages.teacher = 'dominic' and public.has_dominic_booking(messages.student_id))
    )
  );

-- Gelesen markieren je Gespräch
drop function if exists public.mark_chat_read(uuid);
create or replace function public.mark_chat_read(p_student uuid, p_teacher text default 'monica')
returns void language sql security definer set search_path = public as $$
  update public.messages
     set read_at = now()
   where student_id = p_student
     and teacher = p_teacher::public.teacher
     and read_at is null
     and (
       (public.is_admin() and from_admin = false)
       or (p_student = auth.uid() and from_admin = true)
     );
$$;

-- Postfach: eine Zeile je Gespräch (Schüler + Lehrperson)
drop function if exists public.chat_inbox();
create or replace function public.chat_inbox()
returns table (student_id uuid, teacher text, full_name text, email text, level text, last_body text, last_at timestamptz, last_from_admin boolean, unread integer, has_booking boolean)
language sql stable security definer set search_path = public as $$
  select p.id, tt.teacher::text, p.full_name, u.email::text, p.level,
         lm.body, lm.created_at, lm.from_admin,
         coalesce((select count(*)::int from public.messages x where x.student_id = p.id and x.teacher = tt.teacher and x.from_admin = false and x.read_at is null), 0),
         exists (select 1 from public.bookings b where b.student_id = p.id and b.teacher = tt.teacher)
    from public.profiles p
    join auth.users u on u.id = p.id
    cross join (values ('monica'::public.teacher), ('dominic'::public.teacher)) as tt (teacher)
    left join lateral (
      select m.body, m.created_at, m.from_admin from public.messages m
       where m.student_id = p.id and m.teacher = tt.teacher order by m.created_at desc limit 1
    ) lm on true
   where public.is_admin()
     and p.role = 'student'
     and (
       lm.created_at is not null
       or (tt.teacher = 'monica' and exists (select 1 from public.bookings b where b.student_id = p.id and b.teacher = 'monica'))
       or (tt.teacher = 'dominic' and public.has_dominic_booking(p.id))
     )
   order by lm.created_at desc nulls last, p.full_name;
$$;

-- ════════ 0011_reschedule.sql ════════
-- Monica/Dominic können eine Stunde verschieben oder eine neue Zeit vorschlagen.
-- Ein Vorschlag liegt in proposed_starts_at, bis der Schüler annimmt oder ablehnt.

alter table public.bookings add column proposed_starts_at timestamptz;

-- Vorgeschlagene Zeiten gelten als belegt, damit niemand anderes sie bucht.
create or replace function public.busy_slots(p_teacher public.teacher, p_from timestamptz, p_to timestamptz)
returns table (starts_at timestamptz, minutes integer)
language sql stable security definer set search_path = public as $$
  select starts_at, minutes from public.bookings
  where teacher = p_teacher and status in ('requested', 'confirmed')
    and starts_at < p_to and starts_at + make_interval(mins => minutes) > p_from
  union all
  select proposed_starts_at, minutes from public.bookings
  where teacher = p_teacher and status in ('requested', 'confirmed') and proposed_starts_at is not null
    and proposed_starts_at < p_to and proposed_starts_at + make_interval(mins => minutes) > p_from
  union all
  -- Auszeiten erscheinen nur als belegte Zeit, ohne Grund
  select starts_at, (extract(epoch from ends_at - starts_at) / 60)::int from public.time_off
  where teacher = p_teacher and starts_at < p_to and ends_at > p_from;
$$;

-- Schüler nimmt den Vorschlag an (Stunde wandert und ist bestätigt) oder lehnt ihn ab (alte Zeit bleibt).
create or replace function public.answer_proposal(p_id uuid, p_accept boolean)
returns timestamptz
language plpgsql security definer set search_path = public as $$
declare v public.bookings;
begin
  select * into v from public.bookings where id = p_id and student_id = auth.uid() for update;
  if not found then raise exception 'not_found'; end if;
  if v.proposed_starts_at is null or v.status not in ('requested', 'confirmed') then raise exception 'no_proposal'; end if;
  if p_accept then
    if v.proposed_starts_at < now() then raise exception 'too_late'; end if;
    update public.bookings
      set starts_at = v.proposed_starts_at, proposed_starts_at = null, status = 'confirmed', reminder_sent_at = null
      where id = p_id;
  else
    update public.bookings set proposed_starts_at = null where id = p_id;
  end if;
  return v.proposed_starts_at;
exception when exclusion_violation then raise exception 'taken';
end;
$$;

revoke all on function public.answer_proposal(uuid, boolean) from public, anon;
grant execute on function public.answer_proposal(uuid, boolean) to authenticated;

-- ════════ 0012_grants.sql ════════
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

-- ════════ 0013_goethe_levels.sql ════════
-- Goethe-Training pro Stufe buchbar (Dominic 2026-12-21): goetheA1 … goetheC2 statt einem Goethe-Modul.
-- Alte Einträge mit "goethe" (alle Stufen) gelten in der App weiter für jede Stufe.

alter table public.prices drop constraint if exists prices_product_check;
alter table public.prices add constraint prices_product_check check (product in (
  'trial', 'lesson', 'pack5', 'pack10', 'native', 'portal', 'portalYear', 'med', 'tech', 'jur', 'goethe',
  'goetheA1', 'goetheA2', 'goetheB1', 'goetheB2', 'goetheC1', 'goetheC2'));

alter table public.discounts alter column products set default array[
  'trial', 'lesson', 'pack5', 'pack10', 'native', 'portal', 'portalYear', 'med', 'tech', 'jur',
  'goetheA1', 'goetheA2', 'goetheB1', 'goetheB2', 'goetheC1', 'goetheC2'];

create or replace function public.effective_price(p_product text, p_student uuid)
returns numeric
language sql stable security definer set search_path = public as $$
  select case
    -- gratis Probestunde für Geworbene (aus 0009, bleibt erhalten)
    when p_product = 'trial' and p_student is not null
      and exists (select 1 from public.referrals where referred_id = p_student and status <> 'void') then 0
    else round(
    coalesce(
      (select price_usd from public.prices where product = p_product),
      case p_product when 'trial' then 10 when 'lesson' then 25 when 'pack5' then 110 when 'pack10' then 200 when 'native' then 35
        when 'portal' then 10 when 'portalYear' then 90 when 'goethe' then 10 when 'med' then 5 when 'tech' then 5 when 'jur' then 5
        when 'goetheA1' then 5 when 'goetheA2' then 5 when 'goetheB1' then 5 when 'goetheB2' then 5 when 'goetheC1' then 5 when 'goetheC2' then 5 end
    ) * (1 - coalesce((
      select max(percent) from public.discounts
      where p_product = any (products)
        and (student_id is null or student_id = p_student)
        and (valid_until is null or valid_until >= (now() at time zone 'America/Mexico_City')::date)
    ), 0) / 100.0),
  2)
  end;
$$;
