-- ── HilfeNebenan v5 – Migration v2 ──────────────────────────────────────────
-- Führe dieses Script im Supabase SQL-Editor aus (unter: Project → SQL Editor)

-- 1. Profil-Sichtbarkeitsfelder hinzufügen
alter table public.profiles
  add column if not exists show_phone  boolean not null default false,
  add column if not exists show_bio    boolean not null default true,
  add column if not exists show_skills boolean not null default true;

-- 2. Profile-RLS: alle eingeloggten Nutzer dürfen alle Profile lesen
drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_authenticated"
  on public.profiles
  for select
  to authenticated
  using (true);

-- 3. Neue Tabelle: Auftrags-Bewerbungen
create table if not exists public.task_applications (
  id             uuid primary key default gen_random_uuid(),
  task_id        uuid not null references public.tasks (id) on delete cascade,
  applicant_email text not null,
  applicant_name  text not null default '',
  applicant_id    uuid references public.profiles (id) on delete set null,
  status          text not null default 'pending',
  created_by      text not null,
  created_date    timestamptz not null default now(),
  updated_date    timestamptz not null default now(),
  constraint task_applications_status_check
    check (status in ('pending', 'accepted', 'rejected')),
  constraint task_applications_unique
    unique (task_id, applicant_email)
);

-- Indizes
create index if not exists idx_task_applications_task_id
  on public.task_applications (task_id);
create index if not exists idx_task_applications_applicant_email
  on public.task_applications (applicant_email);
create index if not exists idx_task_applications_status
  on public.task_applications (status);

-- updated_date Trigger
drop trigger if exists set_task_applications_updated_date on public.task_applications;
create trigger set_task_applications_updated_date
  before update on public.task_applications
  for each row
  execute function public.set_updated_date();

-- RLS aktivieren
alter table public.task_applications enable row level security;

-- RLS Policies für task_applications
drop policy if exists "applications_select_related" on public.task_applications;
create policy "applications_select_related"
  on public.task_applications
  for select
  to authenticated
  using (
    applicant_email = (auth.jwt() ->> 'email')
    or exists (
      select 1 from public.tasks t
      where t.id = task_id
        and t.created_by = (auth.jwt() ->> 'email')
    )
  );

drop policy if exists "applications_insert_authenticated" on public.task_applications;
create policy "applications_insert_authenticated"
  on public.task_applications
  for insert
  to authenticated
  with check (
    applicant_email = (auth.jwt() ->> 'email')
    and created_by   = (auth.jwt() ->> 'email')
  );

drop policy if exists "applications_update_task_owner" on public.task_applications;
create policy "applications_update_task_owner"
  on public.task_applications
  for update
  to authenticated
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id
        and t.created_by = (auth.jwt() ->> 'email')
    )
  );

drop policy if exists "applications_delete_applicant" on public.task_applications;
create policy "applications_delete_applicant"
  on public.task_applications
  for delete
  to authenticated
  using (applicant_email = (auth.jwt() ->> 'email'));

-- 4. tasks-Tabelle: payment_method-Constraint entfernen (optional, für spätere
--    Vereinfachung). Wir lassen die Spalte bestehen, setzen sie nur nicht mehr
--    über die UI.
--    (Kein ALTER nötig – Spalte bleibt mit Default 'bar')
