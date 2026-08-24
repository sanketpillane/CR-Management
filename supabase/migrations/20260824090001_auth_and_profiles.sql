-- 0001 auth_and_profiles
-- Identity & access: private helper schema, app_role enum, profiles, project_members.

create extension if not exists pgcrypto;

-- Private schema holds SECURITY DEFINER authorization helpers. Never exposed via Data API.
create schema if not exists private;
revoke all on schema private from anon, authenticated;

-- Application role. Reused for global profile role and per-project membership role.
create type public.app_role as enum (
  'admin',
  'delivery_lead',
  'project_manager',
  'team_lead',
  'business_analyst',
  'developer',
  'qa',
  'finance',
  'management',
  'client'
);

-- Generic updated_at maintainer.
create or replace function private.set_updated_at()
returns trigger
language plpgsql
set search_path = ''
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

-- Application-level user info, 1:1 with auth.users.
create table public.profiles (
  id uuid primary key references auth.users (id) on delete cascade,
  full_name text not null default '',
  email text not null,
  role public.app_role not null default 'developer',
  is_active boolean not null default true,
  team_id uuid,
  reporting_manager_id uuid references public.profiles (id) on delete set null,
  phone text,
  avatar_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
comment on table public.profiles is 'Application user profile, 1:1 with auth.users. Authorization source of truth (do not use auth metadata).';

create trigger profiles_set_updated_at
  before update on public.profiles
  for each row execute function private.set_updated_at();

-- Provision a profile whenever an auth user is created. First ever user becomes admin (bootstrap).
create or replace function private.handle_new_user()
returns trigger
language plpgsql
security definer
set search_path = ''
as $$
begin
  insert into public.profiles (id, email, full_name, role, is_active)
  values (
    new.id,
    new.email,
    coalesce(new.raw_user_meta_data ->> 'full_name', split_part(new.email, '@', 1)),
    case when (select count(*) from public.profiles) = 0
         then 'admin'::public.app_role
         else 'developer'::public.app_role end,
    true
  );
  return new;
end;
$$;

create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function private.handle_new_user();

-- Project membership: a user can belong to many projects with different roles.
create table public.project_members (
  id uuid primary key default gen_random_uuid(),
  project_id uuid not null,
  user_id uuid not null references public.profiles (id) on delete cascade,
  project_role public.app_role not null default 'developer',
  is_active boolean not null default true,
  created_at timestamptz not null default now(),
  unique (project_id, user_id)
);
create index project_members_user_id_idx on public.project_members (user_id);
create index project_members_project_id_idx on public.project_members (project_id);

-- ---------------------------------------------------------------------------
-- Authorization helpers (SECURITY DEFINER, private schema, self-identity checked).
-- Used inside RLS policies to avoid recursion and per-row overhead.
-- ---------------------------------------------------------------------------

create or replace function private.current_role()
returns public.app_role
language sql
stable
security definer
set search_path = ''
as $$
  select role from public.profiles where id = (select auth.uid());
$$;

create or replace function private.is_active_user()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce((select is_active from public.profiles where id = (select auth.uid())), false);
$$;

create or replace function private.is_admin()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select is_active and role = 'admin' from public.profiles where id = (select auth.uid())),
    false
  );
$$;

-- Global read: admin + management see everything.
create or replace function private.has_global_read()
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select coalesce(
    (select is_active and role in ('admin','management','delivery_lead')
       from public.profiles where id = (select auth.uid())),
    false
  );
$$;

create or replace function private.is_project_member(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select exists (
    select 1 from public.project_members m
    join public.profiles p on p.id = m.user_id
    where m.project_id = p_project_id
      and m.user_id = (select auth.uid())
      and m.is_active
      and p.is_active
  );
$$;

-- Can view a project's data (CRs etc.).
create or replace function private.can_read_project(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.has_global_read() or private.is_project_member(p_project_id);
$$;

-- Can create/modify data within a project.
create or replace function private.can_write_project(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin() or exists (
    select 1 from public.project_members m
    join public.profiles p on p.id = m.user_id
    where m.project_id = p_project_id
      and m.user_id = (select auth.uid())
      and m.is_active
      and p.is_active
      and m.project_role in
        ('delivery_lead','project_manager','team_lead','business_analyst','developer','qa','finance')
  );
$$;

-- Can manage project configuration / membership.
create or replace function private.can_manage_project(p_project_id uuid)
returns boolean
language sql
stable
security definer
set search_path = ''
as $$
  select private.is_admin() or exists (
    select 1 from public.project_members m
    join public.profiles p on p.id = m.user_id
    where m.project_id = p_project_id
      and m.user_id = (select auth.uid())
      and m.is_active
      and p.is_active
      and m.project_role in ('delivery_lead','project_manager')
  );
$$;

revoke execute on all functions in schema private from public, anon, authenticated, service_role;
