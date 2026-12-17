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
