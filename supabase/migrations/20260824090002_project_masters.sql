-- 0002 project_masters
-- Master/reference data. Status lookups are tables (admin-configurable) per plan 2I.

create table public.clients (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  code text,
  description text,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

create table public.projects (
  id uuid primary key default gen_random_uuid(),
  client_id uuid not null references public.clients (id) on delete restrict,
  name text not null,
  code text,
  description text,
  cr_prefix text not null default 'CR',
  cr_seq integer not null default 0,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (client_id, name)
);
create index projects_client_id_idx on public.projects (client_id);

-- Now that projects exists, wire project_members.project_id FK.
alter table public.project_members
  add constraint project_members_project_id_fkey
  foreign key (project_id) references public.projects (id) on delete cascade;

create table public.groups (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.business_verticals (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

create table public.teams (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  lead_id uuid references public.profiles (id) on delete set null,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);

-- Wire profiles.team_id FK now that teams exists.
alter table public.profiles
  add constraint profiles_team_id_fkey
  foreign key (team_id) references public.teams (id) on delete set null;

create table public.applications (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  code text,
  project_id uuid references public.projects (id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index applications_project_id_idx on public.applications (project_id);

create table public.modules (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  application_id uuid references public.applications (id) on delete cascade,
  is_active boolean not null default true,
  created_at timestamptz not null default now()
);
create index modules_application_id_idx on public.modules (application_id);

create table public.requirement_types (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.priorities (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  color text,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.billing_phases (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

-- CR lifecycle statuses. category groups them for dashboards; flags drive validation.
create table public.cr_statuses (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  category text not null default 'open'
    check (category in ('new','open','in_progress','testing','approval','on_hold','closed','cancelled')),
  is_completed boolean not null default false,
  is_terminal boolean not null default false,
  requires_owner boolean not null default false,
  color text,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.approval_statuses (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.testing_statuses (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  is_passed boolean not null default false,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create table public.billing_statuses (
  id uuid primary key default gen_random_uuid(),
  name text not null unique,
  sort_order integer not null default 0,
  is_active boolean not null default true
);

create trigger clients_set_updated_at before update on public.clients
  for each row execute function private.set_updated_at();
create trigger projects_set_updated_at before update on public.projects
  for each row execute function private.set_updated_at();
