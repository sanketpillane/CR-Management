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
    {"email":"admin@crtrack.dev","name":"Sanket Admin","role":"admin"}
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

-- Real project / client / CR data is loaded from the MOFSL Excel tracker via the
-- in-app Import wizard (Data Sources -> New Import), not from this seed file.
-- This seed only provisions the admin account and baseline lookups above.
