-- 0012 effort_kpi
-- Add total (logged) and estimated effort minutes to the dashboard summary.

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
