-- 0005 approvals_testing_billing
-- Workflow detail tables + attachments + core business-rule validation.

create type public.attachment_document_type as enum (
  'requirement','fsd','screenshot','email','approval','testing_evidence',
  'uat_evidence','deployment_evidence','billing_document','other'
);

create table public.cr_approvals (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  approval_status_id uuid references public.approval_statuses (id) on delete set null,
  requested_date date,
  requested_from text,
  requested_by uuid references public.profiles (id) on delete set null,
  approved_by uuid references public.profiles (id) on delete set null,
  approval_date date,
  comments text,
  evidence_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cr_approvals_cr_id_idx on public.cr_approvals (cr_id, created_at desc);
create trigger cr_approvals_set_updated_at before update on public.cr_approvals
  for each row execute function private.set_updated_at();

create table public.cr_testing (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  testing_status_id uuid references public.testing_statuses (id) on delete set null,
  tester_id uuid references public.profiles (id) on delete set null,
  start_date date,
  completion_date date,
  comments text,
  defects text,
  retest_count integer not null default 0 check (retest_count >= 0),
  evidence_path text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cr_testing_cr_id_idx on public.cr_testing (cr_id, created_at desc);
create trigger cr_testing_set_updated_at before update on public.cr_testing
  for each row execute function private.set_updated_at();

create table public.cr_billing (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  billing_status_id uuid references public.billing_statuses (id) on delete set null,
  billing_phase_id uuid references public.billing_phases (id) on delete set null,
  billable_hours numeric(10,2) check (billable_hours is null or billable_hours >= 0),
  approved_hours numeric(10,2) check (approved_hours is null or approved_hours >= 0),
  amount numeric(14,2) check (amount is null or amount >= 0),
  currency text default 'INR',
  invoice_number text,
  invoice_date date,
  comments text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index cr_billing_cr_id_idx on public.cr_billing (cr_id, created_at desc);
create trigger cr_billing_set_updated_at before update on public.cr_billing
  for each row execute function private.set_updated_at();

create table public.cr_attachments (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  storage_path text not null,
  file_name text not null,
  document_type public.attachment_document_type not null default 'other',
  mime_type text,
  size_bytes bigint,
  version integer not null default 1,
  uploaded_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index cr_attachments_cr_id_idx on public.cr_attachments (cr_id);

-- Core business-rule validation (plan 2N / 25).
create or replace function private.validate_change_request()
returns trigger language plpgsql security definer set search_path = '' as $$
declare v_completed boolean; v_req_owner boolean;
begin
  select is_completed, requires_owner into v_completed, v_req_owner
    from public.cr_statuses where id = new.status_id;
  if coalesce(v_completed, false) and new.completion_date is null then
    raise exception 'Completion date is required when the CR status is a completed status';
  end if;
  if coalesce(v_req_owner, false) and new.owner_id is null then
    raise exception 'An owner is required for the selected CR status';
  end if;
  return new;
end;
$$;

create trigger change_requests_validate
  before insert or update on public.change_requests
  for each row execute function private.validate_change_request();
