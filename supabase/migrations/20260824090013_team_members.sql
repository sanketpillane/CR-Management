-- 0013 team_members
-- Standalone, admin-managed member list for CR assignment. A member may be a plain
-- name/email OR linked to a login user (user_id). CRs are assigned via assigned_to.

create table public.team_members (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text,
  user_id uuid references public.profiles (id) on delete set null,
  is_active boolean not null default true,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index team_members_user_id_idx on public.team_members (user_id);
create trigger team_members_set_updated_at before update on public.team_members
  for each row execute function private.set_updated_at();

alter table public.team_members enable row level security;
-- Anyone active may read the list (assignment dropdowns); only admins may manage it.
create policy tm_sel on public.team_members for select to authenticated
  using ((select private.is_active_user()));
create policy tm_ins on public.team_members for insert to authenticated
  with check ((select private.is_admin()));
create policy tm_upd on public.team_members for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy tm_del on public.team_members for delete to authenticated
  using ((select private.is_admin()));
grant select, insert, update, delete on public.team_members to authenticated;

-- CR assignment now points at a team member (not necessarily a login user).
alter table public.change_requests
  add column assigned_to uuid references public.team_members (id) on delete set null;
create index change_requests_assigned_to_idx on public.change_requests (assigned_to);

-- Rebuild enriched view with assignee fields.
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
  owner.full_name as owner_name, tl.full_name as team_lead_name, pmg.full_name as project_manager_name,
  am.name as assigned_member_name, am.user_id as assigned_user_id,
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
left join public.profiles pmg on pmg.id = cr.project_manager_id
left join public.team_members am on am.id = cr.assigned_to;

grant select on public.cr_enriched to authenticated;

-- Dashboard summary: unassigned now means no assignee.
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
    'unassigned', count(*) filter (where cr.assigned_to is null and st.category not in ('closed','cancelled')),
    'stale', count(*) filter (where not st.is_completed and (current_date - cr.last_activity_at::date) >= 3),
    'completed_this_month', count(*) filter (where st.is_completed
        and cr.completion_date >= date_trunc('month', current_date)::date),
    'blocked', count(*) filter (where cr.is_blocked and st.category not in ('closed','cancelled')),
    'at_risk', count(*) filter (where cr.is_at_risk and st.category not in ('closed','cancelled')),
    'total_effort_minutes', coalesce(sum(cr.actual_effort_minutes), 0),
    'estimated_effort_minutes', coalesce(sum(cr.estimated_effort_minutes), 0)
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

-- Workload is now per assigned team member.
create or replace function public.get_owner_workload(
  p_project_id uuid default null, p_client_id uuid default null
) returns table (owner_id uuid, owner_name text, open_count bigint, overdue_count bigint, completed_count bigint)
language sql stable security invoker set search_path = '' as $$
  select cr.assigned_to, coalesce(am.name, 'Unassigned'),
    count(*) filter (where st.category not in ('closed','cancelled')),
    count(*) filter (where cr.eta < current_date and not st.is_completed),
    count(*) filter (where st.is_completed)
  from public.change_requests cr
  join public.cr_statuses st on st.id = cr.status_id
  left join public.team_members am on am.id = cr.assigned_to
  where cr.deleted_at is null
    and (p_project_id is null or cr.project_id = p_project_id)
    and (p_client_id is null or cr.client_id = p_client_id)
  group by cr.assigned_to, am.name
  order by 3 desc;
$$;
