-- Chat auch mit Dominic: Wer bei Dominic gebucht hat, kann ihm schreiben.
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
  with check (
    student_id = auth.uid() and from_admin = false and sender_id = auth.uid()
    and (teacher = 'monica' or public.has_dominic_booking(auth.uid()))
  );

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
