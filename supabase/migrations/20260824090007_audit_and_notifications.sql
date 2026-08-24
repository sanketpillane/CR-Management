-- 0007 audit_and_notifications
-- Immutable audit trail (DB-driven) + in-app notifications.

create table public.audit_logs (
  id uuid primary key default gen_random_uuid(),
  entity_type text not null,
  entity_id uuid not null,
  action text not null,
  field_name text,
  old_value text,
  new_value text,
  changed_by uuid references public.profiles (id) on delete set null,
  changed_at timestamptz not null default now(),
  metadata jsonb
);
create index audit_logs_entity_idx on public.audit_logs (entity_type, entity_id, changed_at desc);
create index audit_logs_changed_by_idx on public.audit_logs (changed_by);

create table public.notifications (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references public.profiles (id) on delete cascade,
  type text not null default 'general',
  title text not null,
  body text,
  entity_type text,
  entity_id uuid,
  cr_id uuid references public.change_requests (id) on delete cascade,
  is_read boolean not null default false,
  created_at timestamptz not null default now()
);
create index notifications_user_idx on public.notifications (user_id, is_read, created_at desc);

-- Helper: resolve a profile display name.
create or replace function private.profile_name(p_id uuid)
returns text language sql stable security definer set search_path = '' as $$
  select full_name from public.profiles where id = p_id;
$$;

-- DB-driven audit for change_requests (plan 2J / 17).
create or replace function private.audit_change_request()
returns trigger language plpgsql security definer set search_path = '' as $$
declare
  v_actor uuid;
  v_old_terminal boolean;
  v_new_terminal boolean;
begin
  v_actor := coalesce(new.updated_by, (select auth.uid()));

  if tg_op = 'INSERT' then
    insert into public.audit_logs (entity_type, entity_id, action, changed_by, metadata)
    values ('change_request', new.id, 'created', coalesce(new.created_by, v_actor),
            jsonb_build_object('cr_number', new.cr_number, 'title', new.title));
    return new;
  end if;

  if new.status_id is distinct from old.status_id then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'status_changed', 'status',
            (select name from public.cr_statuses where id = old.status_id),
            (select name from public.cr_statuses where id = new.status_id), v_actor);
    select is_terminal into v_old_terminal from public.cr_statuses where id = old.status_id;
    select is_terminal into v_new_terminal from public.cr_statuses where id = new.status_id;
    if coalesce(v_old_terminal, false) and not coalesce(v_new_terminal, false) then
      insert into public.audit_logs (entity_type, entity_id, action, changed_by)
      values ('change_request', new.id, 'reopened', v_actor);
    end if;
  end if;

  if new.owner_id is distinct from old.owner_id then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'owner_changed', 'owner',
            private.profile_name(old.owner_id), private.profile_name(new.owner_id), v_actor);
  end if;

  if new.priority_id is distinct from old.priority_id then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'priority_changed', 'priority',
            (select name from public.priorities where id = old.priority_id),
            (select name from public.priorities where id = new.priority_id), v_actor);
  end if;

  if new.eta is distinct from old.eta then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'eta_changed', 'eta',
            old.eta::text, new.eta::text, v_actor);
  end if;

  if new.approval_status_id is distinct from old.approval_status_id then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'approval_updated', 'approval_status',
            (select name from public.approval_statuses where id = old.approval_status_id),
            (select name from public.approval_statuses where id = new.approval_status_id), v_actor);
  end if;

  if new.testing_status_id is distinct from old.testing_status_id then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'testing_updated', 'testing_status',
            (select name from public.testing_statuses where id = old.testing_status_id),
            (select name from public.testing_statuses where id = new.testing_status_id), v_actor);
  end if;

  if new.billing_status_id is distinct from old.billing_status_id then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'billing_updated', 'billing_status',
            (select name from public.billing_statuses where id = old.billing_status_id),
            (select name from public.billing_statuses where id = new.billing_status_id), v_actor);
  end if;

  if new.completion_date is distinct from old.completion_date then
    insert into public.audit_logs (entity_type, entity_id, action, field_name, old_value, new_value, changed_by)
    values ('change_request', new.id, 'completion_updated', 'completion_date',
            old.completion_date::text, new.completion_date::text, v_actor);
  end if;

  return new;
end;
$$;

create trigger change_requests_audit
  after insert or update on public.change_requests
  for each row execute function private.audit_change_request();

-- Audit attachment uploads.
create or replace function private.audit_attachment()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  insert into public.audit_logs (entity_type, entity_id, action, changed_by, metadata)
  values ('change_request', new.cr_id, 'attachment_uploaded',
          coalesce(new.uploaded_by, (select auth.uid())),
          jsonb_build_object('file_name', new.file_name, 'document_type', new.document_type));
  return new;
end;
$$;

create trigger cr_attachments_audit
  after insert on public.cr_attachments
  for each row execute function private.audit_attachment();
