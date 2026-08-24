-- 0011 cr_enhancements
-- Preserve source owner names, flexible tags, delivery dates, risk/blocked flags,
-- and many-to-many modules. Refresh cr_enriched view + dashboard RPC.

alter table public.change_requests
  add column source_owner_name text,
  add column deployment_date date,
  add column client_signoff_date date,
  add column is_at_risk boolean not null default false,
  add column is_blocked boolean not null default false,
  add column blocked_reason text,
  add column tags text[] not null default '{}';

create index change_requests_tags_idx on public.change_requests using gin (tags);
create index change_requests_blocked_idx on public.change_requests (project_id) where is_blocked;

-- Many-to-many: a CR can touch several modules.
create table public.cr_modules (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  module_id uuid not null references public.modules (id) on delete cascade,
  created_at timestamptz not null default now(),
  unique (cr_id, module_id)
);
create index cr_modules_cr_id_idx on public.cr_modules (cr_id);
create index cr_modules_module_id_idx on public.cr_modules (module_id);

alter table public.cr_modules enable row level security;
create policy cr_modules_sel on public.cr_modules for select to authenticated
  using (private.can_read_cr(cr_id));
create policy cr_modules_ins on public.cr_modules for insert to authenticated
  with check (private.can_write_cr(cr_id));
create policy cr_modules_del on public.cr_modules for delete to authenticated
  using (private.can_write_cr(cr_id));
grant select, insert, update, delete on public.cr_modules to authenticated;

-- Rebuild enriched view (column set changed; also expose all modules).
drop view if exists public.cr_enriched;
create view public.cr_enriched with (security_invoker = true) as
select
  cr.*,
  cl.name as client_name, p.name as project_name, g.name as group_name,
  bv.name as business_vertical_name, tm.name as team_name, app.name as application_name,
  md.name as module_name, rt.name as requirement_type_name,
  pr.name as priority_name, pr.color as priority_color, pr.sort_order as priority_sort,
  st.name as status_name, st.category as status_category, st.color as status_color,
  st.is_completed as status_is_completed, st.is_terminal as status_is_terminal,
  ap.name as approval_status_name, ts.name as testing_status_name,
  bs.name as billing_status_name, bp.name as billing_phase_name,
  owner.full_name as owner_name, tl.full_name as team_lead_name, pm.full_name as project_manager_name,
  (select string_agg(m2.name, ', ' order by m2.name)
     from public.cr_modules cm join public.modules m2 on m2.id = cm.module_id
     where cm.cr_id = cr.id) as modules_all,
  (current_date - cr.date_raised) as cr_age_days,
  case when cr.completion_date is not null and cr.development_start_date is not null
       then (cr.completion_date - cr.development_start_date) end as dev_cycle_days,
  case when cr.completion_date is not null then (cr.completion_date - cr.date_raised) end as total_cycle_days,
  case when cr.completion_date is not null and cr.eta is not null
       then (cr.completion_date - cr.eta) end as eta_variance_days,
  (current_date - cr.last_activity_at::date) as days_since_update,
  (cr.eta is not null and cr.eta < current_date and not coalesce(st.is_completed, false)) as is_overdue,
  (not coalesce(st.is_completed, false) and (current_date - cr.last_activity_at::date) >= 3) as is_stale,
  case
    when coalesce(st.is_completed, false) then 'Completed'
    when cr.eta is not null and cr.eta < current_date and (current_date - cr.eta) > 7 then 'Severely Overdue'
    when cr.eta is not null and cr.eta < current_date then 'Overdue'
    when cr.eta is not null and (cr.eta - current_date) <= 3 then 'At Risk'
    else 'On Track'
  end as health
from public.change_requests cr
left join public.clients cl on cl.id = cr.client_id
left join public.projects p on p.id = cr.project_id
left join public.groups g on g.id = cr.group_id
left join public.business_verticals bv on bv.id = cr.business_vertical_id
left join public.teams tm on tm.id = cr.team_id
left join public.applications app on app.id = cr.application_id
left join public.modules md on md.id = cr.module_id
left join public.requirement_types rt on rt.id = cr.requirement_type_id
left join public.priorities pr on pr.id = cr.priority_id
left join public.cr_statuses st on st.id = cr.status_id
left join public.approval_statuses ap on ap.id = cr.approval_status_id
left join public.testing_statuses ts on ts.id = cr.testing_status_id
left join public.billing_statuses bs on bs.id = cr.billing_status_id
left join public.billing_phases bp on bp.id = cr.billing_phase_id
left join public.profiles owner on owner.id = cr.owner_id
left join public.profiles tl on tl.id = cr.team_lead_id
left join public.profiles pm on pm.id = cr.project_manager_id;

grant select on public.cr_enriched to authenticated;

-- Dashboard summary + blocked / at-risk counts.
create or replace function public.get_dashboard_summary(
  p_project_id uuid default null, p_client_id uuid default null
) returns jsonb language sql stable security invoker set search_path = '' as $$
  select jsonb_build_object(
    'total', count(*),
    'open', count(*) filter (where st.category not in ('closed','cancelled')),
    'completed', count(*) filter (where st.is_completed),
    'overdue', count(*) filter (where cr.eta < current_date and not st.is_completed),
    'high_priority', count(*) filter (where pr.name in ('High','Critical') and st.category not in ('closed','cancelled')),
    'approval_pending', count(*) filter (where ap.name ilike 'pending'),
    'dev_in_progress', count(*) filter (where st.category = 'in_progress'),
    'testing_pending', count(*) filter (where st.category = 'testing'),
    'billing_pending', count(*) filter (where cr.commercial_type = 'Billable'
        and coalesce(bs.name, '') not in ('Billed','Paid','Not Applicable')),
    'unassigned', count(*) filter (where cr.owner_id is null and st.category not in ('closed','cancelled')),
    'stale', count(*) filter (where not st.is_completed and (current_date - cr.last_activity_at::date) >= 3),
    'completed_this_month', count(*) filter (where st.is_completed
        and cr.completion_date >= date_trunc('month', current_date)::date),
    'blocked', count(*) filter (where cr.is_blocked and st.category not in ('closed','cancelled')),
    'at_risk', count(*) filter (where cr.is_at_risk and st.category not in ('closed','cancelled'))
  )
  from public.change_requests cr
  join public.cr_statuses st on st.id = cr.status_id
  left join public.priorities pr on pr.id = cr.priority_id
  left join public.approval_statuses ap on ap.id = cr.approval_status_id
  left join public.billing_statuses bs on bs.id = cr.billing_status_id
  where cr.deleted_at is null
    and (p_project_id is null or cr.project_id = p_project_id)
    and (p_client_id is null or cr.client_id = p_client_id);
$$;
