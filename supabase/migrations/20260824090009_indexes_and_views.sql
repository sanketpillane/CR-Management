-- 0009 indexes_and_views
-- Query indexes, enriched CR view (computed fields), dashboard/analytics RPCs.

-- Frequently filtered columns (plan 2O).
create index change_requests_project_id_idx on public.change_requests (project_id);
create index change_requests_client_id_idx on public.change_requests (client_id);
create index change_requests_owner_id_idx on public.change_requests (owner_id);
create index change_requests_status_id_idx on public.change_requests (status_id);
create index change_requests_priority_id_idx on public.change_requests (priority_id);
create index change_requests_approval_status_id_idx on public.change_requests (approval_status_id);
create index change_requests_testing_status_id_idx on public.change_requests (testing_status_id);
create index change_requests_billing_status_id_idx on public.change_requests (billing_status_id);
create index change_requests_date_raised_idx on public.change_requests (date_raised);
create index change_requests_eta_idx on public.change_requests (eta);
create index change_requests_completion_date_idx on public.change_requests (completion_date);
create index change_requests_updated_at_idx on public.change_requests (updated_at desc);
create index change_requests_last_activity_idx on public.change_requests (last_activity_at desc);
create index change_requests_source_id_idx on public.change_requests (source_id);
create index change_requests_source_item_id_idx on public.change_requests (source_item_id);
-- Compound + partial for the common "active CRs in a project" scans.
create index change_requests_project_status_idx on public.change_requests (project_id, status_id);
create index change_requests_owner_status_idx on public.change_requests (owner_id, status_id);
create index change_requests_active_idx on public.change_requests (project_id) where deleted_at is null;

-- Enriched, denormalised read view. security_invoker => underlying RLS still applies.
create view public.cr_enriched with (security_invoker = true) as
select
  cr.*,
  cl.name  as client_name,
  p.name   as project_name,
  g.name   as group_name,
  bv.name  as business_vertical_name,
  tm.name  as team_name,
  app.name as application_name,
  md.name  as module_name,
  rt.name  as requirement_type_name,
  pr.name  as priority_name,
  pr.color as priority_color,
  pr.sort_order as priority_sort,
  st.name  as status_name,
  st.category as status_category,
  st.color as status_color,
  st.is_completed as status_is_completed,
  st.is_terminal as status_is_terminal,
  ap.name  as approval_status_name,
  ts.name  as testing_status_name,
  bs.name  as billing_status_name,
  bp.name  as billing_phase_name,
  owner.full_name as owner_name,
  tl.full_name as team_lead_name,
  pm.full_name as project_manager_name,
  (current_date - cr.date_raised) as cr_age_days,
  case when cr.completion_date is not null and cr.development_start_date is not null
       then (cr.completion_date - cr.development_start_date) end as dev_cycle_days,
  case when cr.completion_date is not null
       then (cr.completion_date - cr.date_raised) end as total_cycle_days,
  case when cr.completion_date is not null and cr.eta is not null
       then (cr.completion_date - cr.eta) end as eta_variance_days,
  (current_date - cr.last_activity_at::date) as days_since_update,
  (cr.eta is not null and cr.eta < current_date and not coalesce(st.is_completed, false)) as is_overdue,
  (not coalesce(st.is_completed, false)
     and (current_date - cr.last_activity_at::date) >= 3) as is_stale,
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

-- Dashboard KPI summary. security invoker => counts only rows the caller may read.
create or replace function public.get_dashboard_summary(
  p_project_id uuid default null,
  p_client_id uuid default null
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
        and cr.completion_date >= date_trunc('month', current_date)::date)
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

create or replace function public.get_cr_status_distribution(
  p_project_id uuid default null,
  p_client_id uuid default null
) returns table (status_name text, category text, color text, cr_count bigint)
language sql stable security invoker set search_path = '' as $$
  select st.name, st.category, st.color, count(*)
  from public.change_requests cr
  join public.cr_statuses st on st.id = cr.status_id
  where cr.deleted_at is null
    and (p_project_id is null or cr.project_id = p_project_id)
    and (p_client_id is null or cr.client_id = p_client_id)
  group by st.name, st.category, st.color, st.sort_order
  order by st.sort_order;
$$;

create or replace function public.get_cr_priority_distribution(
  p_project_id uuid default null,
  p_client_id uuid default null
) returns table (priority_name text, color text, cr_count bigint)
language sql stable security invoker set search_path = '' as $$
  select coalesce(pr.name, 'Unset'), pr.color, count(*)
  from public.change_requests cr
  left join public.priorities pr on pr.id = cr.priority_id
  where cr.deleted_at is null
    and (p_project_id is null or cr.project_id = p_project_id)
    and (p_client_id is null or cr.client_id = p_client_id)
  group by pr.name, pr.color, pr.sort_order
  order by pr.sort_order nulls last;
$$;

create or replace function public.get_monthly_trend(
  p_project_id uuid default null,
  p_client_id uuid default null,
  p_months integer default 6
) returns table (month date, raised bigint, completed bigint)
language sql stable security invoker set search_path = '' as $$
  with months as (
    select (date_trunc('month', current_date) - (n || ' month')::interval)::date as m
    from generate_series(0, greatest(p_months - 1, 0)) n
  )
  select m.m,
    (select count(*) from public.change_requests cr
       where cr.deleted_at is null and cr.date_raised >= m.m
         and cr.date_raised < (m.m + interval '1 month')
         and (p_project_id is null or cr.project_id = p_project_id)
         and (p_client_id is null or cr.client_id = p_client_id)),
    (select count(*) from public.change_requests cr
       where cr.deleted_at is null and cr.completion_date >= m.m
         and cr.completion_date < (m.m + interval '1 month')
         and (p_project_id is null or cr.project_id = p_project_id)
         and (p_client_id is null or cr.client_id = p_client_id))
  from months m
  order by m.m;
$$;

create or replace function public.get_owner_workload(
  p_project_id uuid default null,
  p_client_id uuid default null
) returns table (owner_id uuid, owner_name text, open_count bigint, overdue_count bigint, completed_count bigint)
language sql stable security invoker set search_path = '' as $$
  select cr.owner_id, coalesce(pf.full_name, 'Unassigned'),
    count(*) filter (where st.category not in ('closed','cancelled')),
    count(*) filter (where cr.eta < current_date and not st.is_completed),
    count(*) filter (where st.is_completed)
  from public.change_requests cr
  join public.cr_statuses st on st.id = cr.status_id
  left join public.profiles pf on pf.id = cr.owner_id
  where cr.deleted_at is null
    and (p_project_id is null or cr.project_id = p_project_id)
    and (p_client_id is null or cr.client_id = p_client_id)
  group by cr.owner_id, pf.full_name
  order by 3 desc;
$$;

revoke execute on function
  public.get_dashboard_summary(uuid, uuid),
  public.get_cr_status_distribution(uuid, uuid),
  public.get_cr_priority_distribution(uuid, uuid),
  public.get_monthly_trend(uuid, uuid, integer),
  public.get_owner_workload(uuid, uuid)
  from public, anon;
grant execute on function
  public.get_dashboard_summary(uuid, uuid),
  public.get_cr_status_distribution(uuid, uuid),
  public.get_cr_priority_distribution(uuid, uuid),
  public.get_monthly_trend(uuid, uuid, integer),
  public.get_owner_workload(uuid, uuid)
  to authenticated;
