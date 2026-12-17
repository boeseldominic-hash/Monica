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
