-- ── HilfeNebenan V5 – Migration v3 (Security & Schema Fixes) ─────────────────
-- Führe dieses Script im Supabase SQL-Editor aus (Project → SQL Editor)

-- ── TEIL 1: Stripe-Session-Idempotenz ────────────────────────────────────────
alter table public.payments
  add column if not exists stripe_session_id text unique;

create index if not exists idx_payments_stripe_session_id
  on public.payments (stripe_session_id);

-- ── TEIL 2: Fehlende Performance-Indizes ─────────────────────────────────────
create index if not exists idx_tasks_created_by_lower
  on public.tasks (lower(created_by));

create index if not exists idx_tasks_assigned_to_lower
  on public.tasks (lower(assigned_to));

create index if not exists idx_messages_sender_lower
  on public.messages (lower(sender_email));

create index if not exists idx_messages_receiver_lower
  on public.messages (lower(receiver_email));

create index if not exists idx_tasks_location_district
  on public.tasks (location_district)
  where status = 'offen';

create index if not exists idx_tasks_category_status
  on public.tasks (category, status, created_date desc);

create index if not exists idx_profiles_location_district
  on public.profiles (location_district);

create index if not exists idx_task_applications_applicant_status
  on public.task_applications (applicant_email, status);

-- ── TEIL 3: RLS-Policy-Fixes ──────────────────────────────────────────────────

-- 3a. Reviews für alle authentifizierten Nutzer öffentlich lesbar
drop policy if exists "reviews_select_related_users" on public.reviews;
create policy "reviews_select_authenticated"
  on public.reviews for select
  to authenticated
  using (true);

-- 3b. task_applications UPDATE: WITH CHECK absichern
drop policy if exists "applications_update_task_owner" on public.task_applications;
create policy "applications_update_task_owner"
  on public.task_applications for update
  to authenticated
  using (
    exists (
      select 1 from public.tasks t
      where t.id = task_id
        and t.created_by = (auth.jwt() ->> 'email')
    )
  )
  with check (
    status in ('pending', 'accepted', 'rejected')
  );

-- 3c. tasks: Helfer darf nur bestimmte Status-Übergänge setzen
drop policy if exists "tasks_update_assigned_helper" on public.tasks;
create policy "tasks_update_assigned_helper"
  on public.tasks for update
  to authenticated
  using (assigned_to = (auth.jwt() ->> 'email'))
  with check (
    assigned_to = (auth.jwt() ->> 'email')
    and status in ('in_bearbeitung', 'erledigt')
  );

-- 3d. Storage: Owner darf eigene Uploads löschen
drop policy if exists "uploads_delete_owner" on storage.objects;
create policy "uploads_delete_owner"
  on storage.objects for delete
  to authenticated
  using (owner = auth.uid() and bucket_id = 'uploads');

-- ── TEIL 4: Auto-Profil-Trigger für OAuth/Magic-Link-Registrierung ───────────
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, created_date, updated_date)
  values (
    new.id,
    coalesce(new.raw_user_meta_data->>'full_name', ''),
    now(),
    now()
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- ── TEIL 5: Atomare Boost-Credit-Verwendung ───────────────────────────────────
create or replace function public.use_boost_credit(uid uuid)
returns boolean
language plpgsql
security definer
set search_path = public
as $$
declare
  current_credits integer;
begin
  select boost_credits into current_credits
  from public.profiles
  where id = uid
  for update;

  if current_credits is null or current_credits <= 0 then
    return false;
  end if;

  update public.profiles
  set boost_credits = boost_credits - 1
  where id = uid;

  return true;
end;
$$;

-- ── TEIL 6: E-Mail-Format-Constraints ────────────────────────────────────────
alter table public.tasks
  drop constraint if exists tasks_created_by_email_format,
  add constraint tasks_created_by_email_format
    check (created_by ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

alter table public.tasks
  drop constraint if exists tasks_assigned_to_email_format,
  add constraint tasks_assigned_to_email_format
    check (assigned_to is null
           or assigned_to ~* '^[^@\s]+@[^@\s]+\.[^@\s]+$');

-- ── TEIL 7: reviewed_user_id für PublicProfile-Reviews ───────────────────────
alter table public.reviews
  add column if not exists reviewed_user_id uuid references public.profiles(id) on delete set null;

create index if not exists idx_reviews_reviewed_user_id
  on public.reviews (reviewed_user_id);
