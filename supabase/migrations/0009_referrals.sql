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
