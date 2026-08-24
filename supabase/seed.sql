-- ============================================================================
-- DEVELOPMENT SEED DATA  (do NOT run against production)
-- Idempotent: masters use ON CONFLICT; demo users are skipped if they exist;
-- sample CRs are only inserted when the change_requests table is empty.
-- Demo login password for every seeded user: Password123!
-- ============================================================================

-- ---- Lookups: priorities ----
insert into public.priorities (name, color, sort_order) values
  ('Low','#10b981',10),('Medium','#f59e0b',20),('High','#f97316',30),('Critical','#ef4444',40)
on conflict (name) do nothing;

-- ---- Lookups: CR statuses ----
insert into public.cr_statuses (name, category, is_completed, is_terminal, requires_owner, color, sort_order) values
  ('New','new',false,false,false,'#6b7280',10),
  ('Under Assessment','open',false,false,false,'#8b5cf6',20),
  ('Approval Pending','approval',false,false,false,'#f59e0b',30),
  ('Approved','open',false,false,false,'#10b981',40),
  ('Planned','open',false,false,false,'#3b82f6',50),
  ('Development In Progress','in_progress',false,false,true,'#2563eb',60),
  ('Internal Testing','testing',false,false,false,'#0ea5e9',70),
  ('Client Testing / UAT','testing',false,false,false,'#06b6d4',80),
  ('Ready for Release','open',false,false,false,'#22c55e',90),
  ('Completed','closed',true,true,false,'#16a34a',100),
  ('On Hold','on_hold',false,false,false,'#eab308',110),
  ('Rejected','cancelled',false,true,false,'#ef4444',120),
  ('Cancelled','cancelled',false,true,false,'#dc2626',130),
  ('Reopened','open',false,false,false,'#f97316',140)
on conflict (name) do nothing;

-- ---- Lookups: approval / testing / billing statuses ----
insert into public.approval_statuses (name, sort_order) values
  ('Not Required',10),('Pending',20),('Approved',30),('Rejected',40),('Rework Required',50)
on conflict (name) do nothing;

insert into public.testing_statuses (name, is_passed, sort_order) values
  ('Not Started',false,10),('In Progress',false,20),('Failed',false,30),
  ('Retesting',false,40),('Passed',true,50)
on conflict (name) do nothing;

insert into public.billing_statuses (name, sort_order) values
  ('Not Applicable',10),('Not Yet Billed',20),('Billing Pending',30),
  ('Submitted for Billing',40),('Billed',50),('Payment Pending',60),('Paid',70)
on conflict (name) do nothing;

-- ---- Lookups: requirement types / billing phases ----
insert into public.requirement_types (name, sort_order) values
  ('Enhancement',10),('Bug Fix',20),('New Feature',30),
  ('Configuration',40),('Data Change',50),('Support',60)
on conflict (name) do nothing;

insert into public.billing_phases (name, sort_order) values
  ('Phase 1',10),('Phase 2',20),('Milestone 1',30),('Milestone 2',40),('Retainer',50)
on conflict (name) do nothing;

-- ---- Master hierarchy ----
insert into public.groups (name, code) values
  ('Core Platform','CORE'),('Integrations','INTG'),('Reports','RPT')
on conflict do nothing;

insert into public.business_verticals (name, code) values
  ('Broking','BRK'),('Wealth','WLT'),('Insurance','INS'),('Banking','BNK')
on conflict do nothing;

insert into public.teams (name) values
  ('Team Alpha'),('Team Bravo'),('QA Team')
on conflict do nothing;

-- ---- Demo users (auth.users + identity). The on_auth_user_created trigger
-- ---- creates the profile; we then set roles with the guard trigger disabled. ----
do $$
declare
  arr jsonb := '[
    {"email":"admin@crtrack.dev","name":"Aarav Admin","role":"admin"},
    {"email":"pm@crtrack.dev","name":"Priya Manager","role":"project_manager"},
    {"email":"lead@crtrack.dev","name":"Rahul Lead","role":"team_lead"},
    {"email":"dev@crtrack.dev","name":"Dev Kumar","role":"developer"},
    {"email":"qa@crtrack.dev","name":"Qadir Tester","role":"qa"},
    {"email":"finance@crtrack.dev","name":"Fatima Finance","role":"finance"},
    {"email":"mgmt@crtrack.dev","name":"Meera Management","role":"management"}
  ]'::jsonb;
  elem jsonb;
  v_uid uuid;
begin
  for elem in select * from jsonb_array_elements(arr) loop
    if not exists (select 1 from auth.users where email = elem->>'email') then
      v_uid := gen_random_uuid();
      insert into auth.users (
        instance_id, id, aud, role, email, encrypted_password, email_confirmed_at,
        created_at, updated_at, raw_app_meta_data, raw_user_meta_data, is_sso_user, is_anonymous,
        -- GoTrue scans these into non-nullable strings; NULL breaks password login.
        confirmation_token, recovery_token, email_change, email_change_token_new,
        phone_change, phone_change_token, reauthentication_token
      ) values (
        '00000000-0000-0000-0000-000000000000', v_uid, 'authenticated', 'authenticated',
        elem->>'email', crypt('Password123!', gen_salt('bf')), now(), now(), now(),
        '{"provider":"email","providers":["email"]}',
        jsonb_build_object('full_name', elem->>'name'), false, false,
        '', '', '', '', '', '', ''
      );
      insert into auth.identities (id, user_id, provider_id, identity_data, provider, last_sign_in_at, created_at, updated_at)
      values (gen_random_uuid(), v_uid, v_uid::text,
        jsonb_build_object('sub', v_uid::text, 'email', elem->>'email'), 'email', now(), now(), now());
    end if;
  end loop;

  -- Apply intended roles (trigger defaulted them to developer/admin).
  alter table public.profiles disable trigger profiles_guard_role;
  for elem in select * from jsonb_array_elements(arr) loop
    update public.profiles p
      set role = (elem->>'role')::public.app_role,
          full_name = elem->>'name'
      from auth.users u
      where u.email = elem->>'email' and p.id = u.id;
  end loop;
  alter table public.profiles enable trigger profiles_guard_role;
end $$;

-- ---- Clients / projects / applications / modules ----
insert into public.clients (name, code, description) values
  ('Motilal Oswal (MOFSL)','MO','Financial services client'),
  ('Sakthi Group','SK','Manufacturing & ERP client')
on conflict (name) do nothing;

insert into public.projects (client_id, name, code, cr_prefix, description)
select c.id, 'MOFSL Digital', 'MOD', 'CR-MO', 'MOFSL digital transformation programme'
from public.clients c where c.name = 'Motilal Oswal (MOFSL)'
on conflict (client_id, name) do nothing;

insert into public.projects (client_id, name, code, cr_prefix, description)
select c.id, 'Sakthi ERP', 'SKE', 'CR-SK', 'Sakthi ERP customisation'
from public.clients c where c.name = 'Sakthi Group'
on conflict (client_id, name) do nothing;

insert into public.applications (name, code, project_id)
select 'Trading Web', 'TW', p.id from public.projects p where p.name = 'MOFSL Digital'
on conflict do nothing;
insert into public.applications (name, code, project_id)
select 'Mobile App', 'MOB', p.id from public.projects p where p.name = 'MOFSL Digital'
on conflict do nothing;

insert into public.modules (name, application_id)
select 'Orders', a.id from public.applications a where a.name = 'Trading Web'
on conflict do nothing;
insert into public.modules (name, application_id)
select 'Portfolio', a.id from public.applications a where a.name = 'Trading Web'
on conflict do nothing;

-- ---- Project memberships ----
insert into public.project_members (project_id, user_id, project_role)
select p.id, pf.id,
  case pf.role when 'admin' then 'project_manager'::public.app_role else pf.role end
from public.projects p
cross join public.profiles pf
where pf.email in ('admin@crtrack.dev','pm@crtrack.dev','lead@crtrack.dev',
                   'dev@crtrack.dev','qa@crtrack.dev','finance@crtrack.dev')
on conflict (project_id, user_id) do nothing;

-- ---- Sample CRs (only when none exist) ----
do $$
declare
  v_project uuid; v_client uuid; v_app uuid; v_mod uuid;
  v_owner_dev uuid; v_owner_lead uuid; v_pm uuid; v_qa uuid;
  v_grp uuid; v_bv uuid; v_team uuid; v_rt uuid;
begin
  if (select count(*) from public.change_requests) > 0 then
    return;
  end if;

  select id into v_project from public.projects where name = 'MOFSL Digital';
  select client_id into v_client from public.projects where id = v_project;
  select id into v_app from public.applications where name = 'Trading Web';
  select id into v_mod from public.modules where name = 'Orders';
  select id into v_owner_dev from public.profiles where email = 'dev@crtrack.dev';
  select id into v_owner_lead from public.profiles where email = 'lead@crtrack.dev';
  select id into v_pm from public.profiles where email = 'pm@crtrack.dev';
  select id into v_qa from public.profiles where email = 'qa@crtrack.dev';
  select id into v_grp from public.groups where name = 'Core Platform';
  select id into v_bv from public.business_verticals where name = 'Broking';
  select id into v_team from public.teams where name = 'Team Alpha';
  select id into v_rt from public.requirement_types where name = 'Enhancement';

  insert into public.change_requests
    (title, description, client_id, project_id, group_id, business_vertical_id, team_id,
     application_id, module_id, requirement_type_id, commercial_type, priority_id, status_id,
     owner_id, team_lead_id, project_manager_id, date_raised, development_start_date, eta,
     completion_date, estimated_effort_minutes, actual_effort_minutes,
     approval_status_id, testing_status_id, billing_status_id, source_item_id, created_by)
  select v.title, v.descr, v_client, v_project, v_grp, v_bv, v_team, v_app, v_mod, v_rt,
     v.commercial::public.commercial_type,
     (select id from public.priorities where name = v.priority),
     (select id from public.cr_statuses where name = v.status),
     v.owner, v_owner_lead, v_pm, v.raised, v.devstart, v.eta, v.completion,
     v.est, v.act,
     (select id from public.approval_statuses where name = v.appr),
     (select id from public.testing_statuses where name = v.test),
     (select id from public.billing_statuses where name = v.bill),
     v.srcid, v_pm
  from (values
    ('Add bulk order upload','Allow users to upload orders via CSV','Enhancement-like',
      'High','Development In Progress', v_owner_dev,
      current_date - 20, current_date - 10, current_date + 5, null::date, 1200, 600,
      'Approved','In Progress','Not Yet Billed','SRC-1001','Billable'),
    ('Fix portfolio P&L rounding','Rounding mismatch in P&L totals',null,
      'Critical','Internal Testing', v_owner_dev,
      current_date - 35, current_date - 25, current_date - 2, null, 480, 500,
      'Approved','Failed','Not Yet Billed','SRC-1002','Billable'),
    ('Dark mode for web app','Add theme toggle across trading web',null,
      'Low','New', null,
      current_date - 3, null, current_date + 30, null, 2400, null,
      'Not Required','Not Started','Not Applicable','SRC-1003','Non-Billable'),
    ('Two-factor auth for login','Add TOTP-based 2FA',null,
      'High','Approval Pending', v_owner_lead,
      current_date - 12, null, current_date + 10, null, 1800, null,
      'Pending','Not Started','Not Yet Billed','SRC-1004','Billable'),
    ('Export watchlist to Excel','One-click watchlist export',null,
      'Medium','Completed', v_owner_dev,
      current_date - 60, current_date - 50, current_date - 40, current_date - 38, 360, 400,
      'Approved','Passed','Billed','SRC-1005','Billable'),
    ('Margin calculator revamp','Rework margin calc UI and logic',null,
      'High','On Hold', v_owner_lead,
      current_date - 45, current_date - 30, current_date - 15, null, 3000, 1200,
      'Rework Required','In Progress','Billing Pending','SRC-1006','Billable'),
    ('SMS alerts for order fills','Send SMS on order execution',null,
      'Medium','Client Testing / UAT', v_owner_dev,
      current_date - 28, current_date - 20, current_date + 3, null, 900, 700,
      'Approved','In Progress','Not Yet Billed','SRC-1007','Billable'),
    ('Deprecate legacy reports','Remove old report screens',null,
      'Low','Planned', null,
      current_date - 8, null, current_date + 20, null, 600, null,
      'Approved','Not Started','Not Applicable','SRC-1008','Non-Billable')
  ) as v(title, descr, extra, priority, status, owner, raised, devstart, eta, completion,
         est, act, appr, test, bill, srcid, commercial);
end $$;
