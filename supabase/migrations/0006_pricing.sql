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
