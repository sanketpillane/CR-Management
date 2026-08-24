-- 0008 rls_policies
-- Enable RLS on every public table and define project/role/ownership-based policies.
-- Authorization lives in private.* SECURITY DEFINER helpers (see 0001/0008).

-- CR-scoped helpers.
create or replace function private.cr_project(p_cr_id uuid)
returns uuid language sql stable security definer set search_path = '' as $$
  select project_id from public.change_requests where id = p_cr_id;
$$;

create or replace function private.can_read_cr(p_cr_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.can_read_project(private.cr_project(p_cr_id));
$$;

create or replace function private.can_write_cr(p_cr_id uuid)
returns boolean language sql stable security definer set search_path = '' as $$
  select private.can_write_project(private.cr_project(p_cr_id));
$$;

-- Prevent privilege escalation: only admins may change role / active flag.
create or replace function private.guard_profile_role()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  if (new.role is distinct from old.role or new.is_active is distinct from old.is_active)
     and not private.is_admin() then
    raise exception 'Only admins can change a profile role or active status';
  end if;
  return new;
end;
$$;
create trigger profiles_guard_role
  before update on public.profiles
  for each row execute function private.guard_profile_role();

-- ---- Master / lookup tables: read = active user, write = admin ----
do $$
declare t text;
begin
  foreach t in array array[
    'clients','projects','groups','business_verticals','teams','applications','modules',
    'requirement_types','priorities','billing_phases','cr_statuses',
    'approval_statuses','testing_statuses','billing_statuses'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('create policy %I on public.%I for select to authenticated using ((select private.is_active_user()));', t||'_sel', t);
    execute format('create policy %I on public.%I for insert to authenticated with check ((select private.is_admin()));', t||'_ins', t);
    execute format('create policy %I on public.%I for update to authenticated using ((select private.is_admin())) with check ((select private.is_admin()));', t||'_upd', t);
    execute format('create policy %I on public.%I for delete to authenticated using ((select private.is_admin()));', t||'_del', t);
  end loop;
end $$;

-- ---- CR-scoped child tables: read/write follow the parent CR's project ----
do $$
declare t text;
begin
  foreach t in array array[
    'cr_updates','cr_comments','cr_relationships','effort_logs',
    'cr_approvals','cr_testing','cr_billing','cr_attachments'
  ] loop
    execute format('alter table public.%I enable row level security;', t);
    execute format('create policy %I on public.%I for select to authenticated using (private.can_read_cr(cr_id));', t||'_sel', t);
    execute format('create policy %I on public.%I for insert to authenticated with check (private.can_write_cr(cr_id));', t||'_ins', t);
    execute format('create policy %I on public.%I for update to authenticated using (private.can_write_cr(cr_id)) with check (private.can_write_cr(cr_id));', t||'_upd', t);
    execute format('create policy %I on public.%I for delete to authenticated using (private.can_write_cr(cr_id));', t||'_del', t);
  end loop;
end $$;

-- ---- profiles ----
alter table public.profiles enable row level security;
create policy profiles_sel on public.profiles for select to authenticated using (true);
create policy profiles_upd_self on public.profiles for update to authenticated
  using (id = (select auth.uid())) with check (id = (select auth.uid()));
create policy profiles_upd_admin on public.profiles for update to authenticated
  using ((select private.is_admin())) with check ((select private.is_admin()));
create policy profiles_ins_admin on public.profiles for insert to authenticated
  with check ((select private.is_admin()));
create policy profiles_del_admin on public.profiles for delete to authenticated
  using ((select private.is_admin()));

-- ---- project_members ----
alter table public.project_members enable row level security;
create policy pm_sel on public.project_members for select to authenticated
  using (user_id = (select auth.uid()) or private.can_read_project(project_id));
create policy pm_ins on public.project_members for insert to authenticated
  with check (private.can_manage_project(project_id));
create policy pm_upd on public.project_members for update to authenticated
  using (private.can_manage_project(project_id)) with check (private.can_manage_project(project_id));
create policy pm_del on public.project_members for delete to authenticated
  using (private.can_manage_project(project_id));

-- ---- change_requests ----
alter table public.change_requests enable row level security;
create policy cr_sel on public.change_requests for select to authenticated
  using (private.can_read_project(project_id) and (deleted_at is null or (select private.is_admin())));
create policy cr_ins on public.change_requests for insert to authenticated
  with check (private.can_write_project(project_id));
create policy cr_upd on public.change_requests for update to authenticated
  using (private.can_write_project(project_id)) with check (private.can_write_project(project_id));
create policy cr_del on public.change_requests for delete to authenticated
  using ((select private.is_admin()));

-- ---- column_mappings ----
alter table public.column_mappings enable row level security;
create policy cm_sel on public.column_mappings for select to authenticated
  using ((select private.is_active_user()));
create policy cm_ins on public.column_mappings for insert to authenticated
  with check ((select private.is_admin()) or (project_id is not null and private.can_write_project(project_id)));
create policy cm_upd on public.column_mappings for update to authenticated
  using ((select private.is_admin()) or (project_id is not null and private.can_write_project(project_id)))
  with check ((select private.is_admin()) or (project_id is not null and private.can_write_project(project_id)));
create policy cm_del on public.column_mappings for delete to authenticated
  using ((select private.is_admin()) or (project_id is not null and private.can_manage_project(project_id)));

-- ---- data_sources ----
alter table public.data_sources enable row level security;
create policy ds_sel on public.data_sources for select to authenticated using (private.can_read_project(project_id));
create policy ds_ins on public.data_sources for insert to authenticated with check (private.can_write_project(project_id));
create policy ds_upd on public.data_sources for update to authenticated
  using (private.can_write_project(project_id)) with check (private.can_write_project(project_id));
create policy ds_del on public.data_sources for delete to authenticated using (private.can_manage_project(project_id));

-- ---- import_batches ----
alter table public.import_batches enable row level security;
create policy ib_sel on public.import_batches for select to authenticated using (private.can_read_project(project_id));
create policy ib_ins on public.import_batches for insert to authenticated with check (private.can_write_project(project_id));
create policy ib_upd on public.import_batches for update to authenticated
  using (private.can_write_project(project_id)) with check (private.can_write_project(project_id));
create policy ib_del on public.import_batches for delete to authenticated using (private.can_manage_project(project_id));

-- ---- import_rows (scoped through their batch) ----
alter table public.import_rows enable row level security;
create policy ir_sel on public.import_rows for select to authenticated
  using (exists (select 1 from public.import_batches b where b.id = batch_id and private.can_read_project(b.project_id)));
create policy ir_ins on public.import_rows for insert to authenticated
  with check (exists (select 1 from public.import_batches b where b.id = batch_id and private.can_write_project(b.project_id)));
create policy ir_upd on public.import_rows for update to authenticated
  using (exists (select 1 from public.import_batches b where b.id = batch_id and private.can_write_project(b.project_id)))
  with check (exists (select 1 from public.import_batches b where b.id = batch_id and private.can_write_project(b.project_id)));
create policy ir_del on public.import_rows for delete to authenticated
  using (exists (select 1 from public.import_batches b where b.id = batch_id and private.can_write_project(b.project_id)));

-- ---- audit_logs (immutable; read only, no write policies) ----
alter table public.audit_logs enable row level security;
create policy audit_sel on public.audit_logs for select to authenticated
  using ((select private.is_admin())
         or (select private.current_role()) = 'management'
         or (entity_type = 'change_request' and private.can_read_cr(entity_id)));

-- ---- notifications ----
alter table public.notifications enable row level security;
create policy notif_sel on public.notifications for select to authenticated
  using (user_id = (select auth.uid()));
create policy notif_upd on public.notifications for update to authenticated
  using (user_id = (select auth.uid())) with check (user_id = (select auth.uid()));
create policy notif_ins on public.notifications for insert to authenticated
  with check ((select private.is_admin()));
create policy notif_del on public.notifications for delete to authenticated
  using (user_id = (select auth.uid()) or (select private.is_admin()));

-- ---- Grants: authenticated works through RLS; anon has no access ----
grant usage on schema public to authenticated;
grant select, insert, update, delete on all tables in schema public to authenticated;

-- RLS-helper functions must be executable by authenticated (private schema is not API-exposed).
revoke execute on all functions in schema private from public, anon;
grant execute on all functions in schema private to authenticated, service_role;
