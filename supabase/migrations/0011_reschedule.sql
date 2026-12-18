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
