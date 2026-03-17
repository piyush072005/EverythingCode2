-- IEEE SB RKGIT (Supabase) schema + RLS
-- Run this in Supabase SQL Editor.

create extension if not exists "pgcrypto";

-- 1) Profiles (required)
create table if not exists public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text,
  membership_id text,
  branch text,
  year text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create or replace function public.set_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists profiles_set_updated_at on public.profiles;
create trigger profiles_set_updated_at
before update on public.profiles
for each row execute function public.set_updated_at();

alter table public.profiles enable row level security;

drop policy if exists "profiles_select_own" on public.profiles;
create policy "profiles_select_own"
on public.profiles for select
to authenticated
using (id = auth.uid());

drop policy if exists "profiles_insert_own" on public.profiles;
create policy "profiles_insert_own"
on public.profiles for insert
to authenticated
with check (id = auth.uid());

drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_update_own"
on public.profiles for update
to authenticated
using (id = auth.uid())
with check (id = auth.uid());

-- Auto-create a profile row on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = public
as $$
begin
  insert into public.profiles (id, full_name, branch)
  values (
    new.id,
    coalesce(new.raw_user_meta_data ->> 'full_name', null),
    'IEEE SB RKGIT'
  )
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
after insert on auth.users
for each row execute procedure public.handle_new_user();

-- Helper for admin checks inside RLS
create or replace function public.is_admin()
returns boolean
language sql
stable
as $$
  select coalesce(auth.jwt() -> 'app_metadata' ->> 'role', '') = 'admin';
$$;

-- 2) Events (for landing + admin dashboard)
create table if not exists public.events (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  description text,
  location text,
  starts_at timestamptz not null,
  published boolean not null default true,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

drop trigger if exists events_set_updated_at on public.events;
create trigger events_set_updated_at
before update on public.events
for each row execute function public.set_updated_at();

alter table public.events enable row level security;

drop policy if exists "events_select_published" on public.events;
create policy "events_select_published"
on public.events for select
to anon, authenticated
using (published = true);

drop policy if exists "events_admin_insert" on public.events;
create policy "events_admin_insert"
on public.events for insert
to authenticated
with check (public.is_admin());

drop policy if exists "events_admin_update" on public.events;
create policy "events_admin_update"
on public.events for update
to authenticated
using (public.is_admin())
with check (public.is_admin());

drop policy if exists "events_admin_delete" on public.events;
create policy "events_admin_delete"
on public.events for delete
to authenticated
using (public.is_admin());

-- 3) Event registrations (for member account)
create table if not exists public.event_registrations (
  user_id uuid not null references auth.users (id) on delete cascade,
  event_id uuid not null references public.events (id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (user_id, event_id)
);

alter table public.event_registrations enable row level security;

drop policy if exists "registrations_select_own" on public.event_registrations;
create policy "registrations_select_own"
on public.event_registrations for select
to authenticated
using (user_id = auth.uid());

drop policy if exists "registrations_insert_own" on public.event_registrations;
create policy "registrations_insert_own"
on public.event_registrations for insert
to authenticated
with check (user_id = auth.uid());

drop policy if exists "registrations_delete_own" on public.event_registrations;
create policy "registrations_delete_own"
on public.event_registrations for delete
to authenticated
using (user_id = auth.uid());

