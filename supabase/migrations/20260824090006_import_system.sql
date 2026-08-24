-- 0006 import_system
-- Multi-source Excel/CSV import: sources, mapping templates, batches, staged rows.

create type public.data_source_type as enum
  ('excel','csv','google_sheet','zoho_sheet','sharepoint','onedrive');

create type public.import_batch_status as enum
  ('uploaded','mapping_required','validating','ready','importing',
   'completed','completed_with_errors','failed');

create type public.import_row_status as enum
  ('pending','valid','invalid','duplicate','imported','skipped');

-- Reusable column mapping templates (source column -> app field).
create table public.column_mappings (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  project_id uuid references public.projects (id) on delete cascade,
  source_type public.data_source_type not null default 'excel',
  mapping jsonb not null default '{}'::jsonb,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index column_mappings_project_id_idx on public.column_mappings (project_id);
create trigger column_mappings_set_updated_at before update on public.column_mappings
  for each row execute function private.set_updated_at();

create table public.data_sources (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  client_id uuid references public.clients (id) on delete set null,
  project_id uuid not null references public.projects (id) on delete cascade,
  source_type public.data_source_type not null default 'excel',
  sheet_tab text,
  mapping_template_id uuid references public.column_mappings (id) on delete set null,
  last_import_at timestamptz,
  record_count integer not null default 0,
  success_count integer not null default 0,
  failed_count integer not null default 0,
  status text not null default 'active',
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index data_sources_project_id_idx on public.data_sources (project_id);
create trigger data_sources_set_updated_at before update on public.data_sources
  for each row execute function private.set_updated_at();

create table public.import_batches (
  id uuid primary key default gen_random_uuid(),
  data_source_id uuid references public.data_sources (id) on delete set null,
  project_id uuid not null references public.projects (id) on delete cascade,
  client_id uuid references public.clients (id) on delete set null,
  file_path text,
  file_name text,
  status public.import_batch_status not null default 'uploaded',
  total_rows integer not null default 0,
  valid_rows integer not null default 0,
  invalid_rows integer not null default 0,
  duplicate_rows integer not null default 0,
  imported_rows integer not null default 0,
  mapping jsonb not null default '{}'::jsonb,
  error_summary jsonb,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  completed_at timestamptz
);
create index import_batches_project_id_idx on public.import_batches (project_id);
create index import_batches_status_idx on public.import_batches (status);

create table public.import_rows (
  id uuid primary key default gen_random_uuid(),
  batch_id uuid not null references public.import_batches (id) on delete cascade,
  row_number integer not null,
  raw_data jsonb not null default '{}'::jsonb,
  mapped_data jsonb,
  status public.import_row_status not null default 'pending',
  errors jsonb,
  cr_id uuid references public.change_requests (id) on delete set null,
  created_at timestamptz not null default now()
);
create index import_rows_batch_id_idx on public.import_rows (batch_id, status);

-- Wire the deferred FKs on change_requests.
alter table public.change_requests
  add constraint change_requests_source_id_fkey
  foreign key (source_id) references public.data_sources (id) on delete set null;
alter table public.change_requests
  add constraint change_requests_import_batch_id_fkey
  foreign key (import_batch_id) references public.import_batches (id) on delete set null;
