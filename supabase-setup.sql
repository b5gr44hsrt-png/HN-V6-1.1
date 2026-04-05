create extension if not exists pgcrypto;

create or replace function public.increment_boost_credits(uid uuid)
returns void
language sql
security definer
as $$
  update public.profiles
  set boost_credits = boost_credits + 1
  where id = uid;
$$;

create or replace function public.set_updated_date()
returns trigger
language plpgsql
as $$
begin
  new.updated_date = now();
  return new;
end;
$$;

create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  bio text not null default '',
  skills text[] not null default '{}'::text[],
  profile_image text not null default '',
  location_district text not null default '',
  location_lat double precision,
  location_lng double precision,
  phone text not null default '',
  is_verified boolean not null default false,
  is_pro boolean not null default false,
  is_premium boolean not null default false,
  boost_credits integer not null default 0 check (boost_credits >= 0),
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create table if not exists public.tasks (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text not null default '',
  category text not null,
  price_type text not null default 'festpreis',
  price_amount numeric(10,2),
  payment_method text not null default 'bar',
  is_urgent boolean not null default false,
  location_district text not null default '',
  location_address text not null default '',
  location_lat double precision,
  location_lng double precision,
  date_needed date,
  time_slot text not null default '',
  image_urls text[] not null default '{}'::text[],
  status text not null default 'offen',
  creator_name text not null default '',
  creator_phone text not null default '',
  created_by text not null,
  assigned_to text,
  assigned_to_name text,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  constraint tasks_price_type_check check (price_type in ('festpreis', 'stundenlohn', 'verhandlungsbasis')),
  constraint tasks_payment_method_check check (payment_method in ('bar', 'paypal', 'ueberweisung', 'nach_vereinbarung')),
  constraint tasks_status_check check (status in ('offen', 'angenommen', 'in_bearbeitung', 'erledigt', 'abgebrochen'))
);

create table if not exists public.reviews (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  reviewer_email text not null,
  reviewer_name text not null default '',
  reviewed_email text not null,
  reviewed_name text not null default '',
  role text not null,
  rating integer not null check (rating between 1 and 5),
  reliability_rating integer not null default 0 check (reliability_rating between 0 and 5),
  friendliness_rating integer not null default 0 check (friendliness_rating between 0 and 5),
  quality_rating integer not null default 0 check (quality_rating between 0 and 5),
  comment text not null default '',
  created_by text not null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  constraint reviews_role_check check (role in ('auftraggeber', 'helfer')),
  constraint reviews_unique_per_task unique (task_id, reviewer_email)
);

create table if not exists public.messages (
  id uuid primary key default gen_random_uuid(),
  task_id uuid not null references public.tasks (id) on delete cascade,
  sender_email text not null,
  sender_name text not null default '',
  receiver_email text not null,
  content text not null,
  created_by text not null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now()
);

create table if not exists public.subscriptions (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  stripe_customer_id text not null,
  stripe_subscription_id text not null unique,
  plan text not null,
  status text not null default 'active',
  current_period_start timestamptz not null,
  current_period_end timestamptz not null,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  constraint subscriptions_plan_check check (plan in ('pro', 'premium')),
  constraint subscriptions_status_check check (status in ('active', 'canceled', 'past_due', 'unpaid'))
);

create table if not exists public.payments (
  id uuid primary key default gen_random_uuid(),
  user_id uuid references public.profiles (id) on delete set null,
  stripe_payment_intent_id text unique,
  stripe_customer_id text,
  amount_cents integer not null,
  currency text not null default 'eur',
  status text not null default 'pending',
  product_type text not null,
  stripe_metadata jsonb not null default '{}'::jsonb,
  created_date timestamptz not null default now(),
  updated_date timestamptz not null default now(),
  constraint payments_status_check check (status in ('pending', 'succeeded', 'failed')),
  constraint payments_product_type_check check (product_type in ('pro', 'premium', 'boost'))
);

create index if not exists idx_tasks_status_created_date on public.tasks (status, created_date desc);
create index if not exists idx_tasks_created_by on public.tasks (created_by);
create index if not exists idx_tasks_assigned_to on public.tasks (assigned_to);
create index if not exists idx_reviews_reviewed_email on public.reviews (reviewed_email);
create index if not exists idx_reviews_task_id on public.reviews (task_id);
create index if not exists idx_messages_task_id_created_date on public.messages (task_id, created_date asc);
create index if not exists idx_messages_sender_email on public.messages (sender_email);
create index if not exists idx_messages_receiver_email on public.messages (receiver_email);

create index if not exists idx_subscriptions_user_id on public.subscriptions (user_id);
create index if not exists idx_subscriptions_stripe_customer_id on public.subscriptions (stripe_customer_id);
create index if not exists idx_payments_user_id on public.payments (user_id);
create index if not exists idx_payments_stripe_customer_id on public.payments (stripe_customer_id);

drop trigger if exists set_profiles_updated_date on public.profiles;
create trigger set_profiles_updated_date
before update on public.profiles
for each row
execute function public.set_updated_date();

drop trigger if exists set_tasks_updated_date on public.tasks;
create trigger set_tasks_updated_date
before update on public.tasks
for each row
execute function public.set_updated_date();

drop trigger if exists set_reviews_updated_date on public.reviews;
create trigger set_reviews_updated_date
before update on public.reviews
for each row
execute function public.set_updated_date();

drop trigger if exists set_messages_updated_date on public.messages;
create trigger set_messages_updated_date
before update on public.messages
for each row
execute function public.set_updated_date();

drop trigger if exists set_subscriptions_updated_date on public.subscriptions;
create trigger set_subscriptions_updated_date
before update on public.subscriptions
for each row
execute function public.set_updated_date();

drop trigger if exists set_payments_updated_date on public.payments;
create trigger set_payments_updated_date
before update on public.payments
for each row
execute function public.set_updated_date();

alter table public.profiles enable row level security;
alter table public.tasks enable row level security;
alter table public.reviews enable row level security;
alter table public.messages enable row level security;
alter table public.subscriptions enable row level security;
alter table public.payments enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles
for select
to authenticated
using (auth.uid() = id);

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles
for insert
to authenticated
with check (auth.uid() = id);

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles
for update
to authenticated
using (auth.uid() = id)
with check (auth.uid() = id);

drop policy if exists "tasks_select_all" on public.tasks;
create policy "tasks_select_all"
on public.tasks
for select
to anon, authenticated
using (true);

drop policy if exists "tasks_insert_authenticated" on public.tasks;
create policy "tasks_insert_authenticated"
on public.tasks
for insert
to authenticated
with check (
  created_by = (auth.jwt() ->> 'email')
);

drop policy if exists "tasks_update_owner" on public.tasks;
create policy "tasks_update_owner"
on public.tasks
for update
to authenticated
using (
  created_by = (auth.jwt() ->> 'email')
)
with check (
  created_by = (auth.jwt() ->> 'email')
);

drop policy if exists "tasks_accept_open_task" on public.tasks;
create policy "tasks_accept_open_task"
on public.tasks
for update
to authenticated
using (
  status = 'offen'
  and assigned_to is null
  and created_by <> (auth.jwt() ->> 'email')
)
with check (
  assigned_to = (auth.jwt() ->> 'email')
);

drop policy if exists "tasks_update_assigned_helper" on public.tasks;
create policy "tasks_update_assigned_helper"
on public.tasks
for update
to authenticated
using (
  assigned_to = (auth.jwt() ->> 'email')
)
with check (
  assigned_to = (auth.jwt() ->> 'email')
);

drop policy if exists "tasks_delete_owner" on public.tasks;
create policy "tasks_delete_owner"
on public.tasks
for delete
to authenticated
using (
  created_by = (auth.jwt() ->> 'email')
);

drop policy if exists "reviews_select_related_users" on public.reviews;
create policy "reviews_select_related_users"
on public.reviews
for select
to authenticated
using (
  reviewed_email = (auth.jwt() ->> 'email')
  or reviewer_email = (auth.jwt() ->> 'email')
);

drop policy if exists "reviews_insert_reviewer" on public.reviews;
create policy "reviews_insert_reviewer"
on public.reviews
for insert
to authenticated
with check (
  reviewer_email = (auth.jwt() ->> 'email')
  and created_by = (auth.jwt() ->> 'email')
);

drop policy if exists "messages_select_participants" on public.messages;
create policy "messages_select_participants"
on public.messages
for select
to authenticated
using (
  sender_email = (auth.jwt() ->> 'email')
  or receiver_email = (auth.jwt() ->> 'email')
);

drop policy if exists "messages_insert_sender" on public.messages;
create policy "messages_insert_sender"
on public.messages
for insert
to authenticated
with check (
  sender_email = (auth.jwt() ->> 'email')
  and created_by = (auth.jwt() ->> 'email')
  and exists (
    select 1
    from public.tasks t
    where t.id = messages.task_id
      and (
        (t.created_by = sender_email and t.assigned_to = receiver_email)
        or
        (t.created_by = receiver_email and t.assigned_to = sender_email)
      )
  )
);

drop policy if exists "subscriptions_select_own" on public.subscriptions;
create policy "subscriptions_select_own"
on public.subscriptions
for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "payments_select_own" on public.payments;
create policy "payments_select_own"
on public.payments
for select
to authenticated
using (user_id = auth.uid());

-- subscriptions + payments are written only by the server (service_role via webhook)
-- no insert/update policies for authenticated users

drop policy if exists "uploads_insert_authenticated" on storage.objects;
create policy "uploads_insert_authenticated"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'uploads');
