-- 0004 comments_and_updates
-- Historical development updates, structured comments, relationships, effort logs.

create type public.comment_type as enum
  ('internal','client','development','testing','approval','billing','general');

create type public.relationship_type as enum
  ('parent','child','related','duplicate_of','blocked_by','depends_on');

-- Development updates. Append-only history (never overwrite previous updates).
create table public.cr_updates (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  current_status text,
  work_completed text,
  next_action text,
  effort_minutes integer check (effort_minutes is null or effort_minutes >= 0),
  blocker text,
  revised_eta date,
  comment text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index cr_updates_cr_id_idx on public.cr_updates (cr_id, created_at desc);

create table public.cr_comments (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  comment_type public.comment_type not null default 'general',
  body text not null,
  mentions uuid[] not null default '{}',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  deleted_at timestamptz
);
create index cr_comments_cr_id_idx on public.cr_comments (cr_id, created_at desc);
create trigger cr_comments_set_updated_at before update on public.cr_comments
  for each row execute function private.set_updated_at();

create table public.cr_relationships (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  related_cr_id uuid not null references public.change_requests (id) on delete cascade,
  relationship_type public.relationship_type not null default 'related',
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now(),
  unique (cr_id, related_cr_id, relationship_type),
  check (cr_id <> related_cr_id)
);
create index cr_relationships_cr_id_idx on public.cr_relationships (cr_id);
create index cr_relationships_related_cr_id_idx on public.cr_relationships (related_cr_id);

create table public.effort_logs (
  id uuid primary key default gen_random_uuid(),
  cr_id uuid not null references public.change_requests (id) on delete cascade,
  user_id uuid references public.profiles (id) on delete set null,
  minutes integer not null check (minutes >= 0),
  work_date date not null default current_date,
  notes text,
  created_by uuid references public.profiles (id) on delete set null,
  created_at timestamptz not null default now()
);
create index effort_logs_cr_id_idx on public.effort_logs (cr_id);
create index effort_logs_user_id_idx on public.effort_logs (user_id);

-- Touch parent CR last_activity_at on new updates/comments (stale detection).
create or replace function private.touch_cr_activity()
returns trigger language plpgsql security definer set search_path = '' as $$
begin
  update public.change_requests set last_activity_at = now() where id = new.cr_id;
  return new;
end;
$$;

create trigger cr_updates_touch_activity after insert on public.cr_updates
  for each row execute function private.touch_cr_activity();
create trigger cr_comments_touch_activity after insert on public.cr_comments
  for each row execute function private.touch_cr_activity();
