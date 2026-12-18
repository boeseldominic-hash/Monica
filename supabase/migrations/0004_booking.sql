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
