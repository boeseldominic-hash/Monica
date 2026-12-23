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
