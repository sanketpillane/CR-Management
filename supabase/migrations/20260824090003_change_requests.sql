-- 0003 change_requests
-- Core CR summary/state table. Detail lives in child tables (0004/0005).

create type public.commercial_type as enum ('Billable', 'Non-Billable');

create table public.change_requests (
  id uuid primary key default gen_random_uuid(),
  cr_number text not null unique,
  source_item_id text,
  title text not null,
  description text,

  client_id uuid not null references public.clients (id) on delete restrict,
  project_id uuid not null references public.projects (id) on delete restrict,
  group_id uuid references public.groups (id) on delete set null,
  business_vertical_id uuid references public.business_verticals (id) on delete set null,
  team_id uuid references public.teams (id) on delete set null,
  application_id uuid references public.applications (id) on delete set null,
  module_id uuid references public.modules (id) on delete set null,
  requirement_type_id uuid references public.requirement_types (id) on delete set null,

  commercial_type public.commercial_type,
  priority_id uuid references public.priorities (id) on delete set null,
  status_id uuid not null references public.cr_statuses (id) on delete restrict,

  owner_id uuid references public.profiles (id) on delete set null,
  team_lead_id uuid references public.profiles (id) on delete set null,
  project_manager_id uuid references public.profiles (id) on delete set null,

  date_raised date default current_date,
  development_start_date date,
  eta date,
  completion_date date,

  estimated_effort_minutes integer check (estimated_effort_minutes is null or estimated_effort_minutes >= 0),
  actual_effort_minutes integer check (actual_effort_minutes is null or actual_effort_minutes >= 0),

  approval_status_id uuid references public.approval_statuses (id) on delete set null,
  testing_status_id uuid references public.testing_statuses (id) on delete set null,
  billing_status_id uuid references public.billing_statuses (id) on delete set null,
  billing_phase_id uuid references public.billing_phases (id) on delete set null,

  source_id uuid,                     -- data_sources FK wired in 0006
  source_last_synced_at timestamptz,
  import_batch_id uuid,               -- import_batches FK wired in 0006

  last_activity_at timestamptz not null default now(),
  created_by uuid references public.profiles (id) on delete set null,
  updated_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);

-- Duplicate protection: same source item within a project+source is unique.
create unique index change_requests_source_dedup_idx
  on public.change_requests (project_id, source_id, source_item_id)
  where source_id is not null and source_item_id is not null;

-- Generate a human-readable per-project CR number on insert.
create or replace function private.assign_cr_number()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_prefix text; v_seq integer;
begin
  if new.client_id is null then
    select client_id into new.client_id from public.projects where id = new.project_id;
  end if;
  if new.cr_number is not null and length(trim(new.cr_number)) > 0 then
    return new;
  end if;
  update public.projects set cr_seq = cr_seq + 1
    where id = new.project_id
    returning cr_prefix, cr_seq into v_prefix, v_seq;
  if v_seq is null then
    raise exception 'Invalid project_id % for CR numbering', new.project_id;
  end if;
  new.cr_number := v_prefix || '-' || lpad(v_seq::text, 5, '0');
  return new;
end;
$$;

create trigger change_requests_assign_number
  before insert on public.change_requests
  for each row execute function private.assign_cr_number();

create trigger change_requests_set_updated_at
  before update on public.change_requests
  for each row execute function private.set_updated_at();
