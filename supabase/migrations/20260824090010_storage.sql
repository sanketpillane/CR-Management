-- 0010 storage
-- Private buckets for CR attachments and import files. Access mirrors project authorization.
-- Path convention: {bucket}/{project_id}/{cr_id|batch_id}/{file_name}

insert into storage.buckets (id, name, public)
values ('cr-attachments', 'cr-attachments', false),
       ('import-files', 'import-files', false)
on conflict (id) do nothing;

-- Safe uuid cast (returns null instead of erroring on a non-uuid path segment).
create or replace function private.safe_uuid(t text)
returns uuid language plpgsql immutable set search_path = '' as $$
begin
  return t::uuid;
exception when others then
  return null;
end;
$$;
grant execute on function private.safe_uuid(text) to authenticated, service_role;

-- First path segment is the project_id.
create policy "cr_files_read" on storage.objects for select to authenticated
  using (bucket_id in ('cr-attachments','import-files')
         and private.can_read_project(private.safe_uuid((storage.foldername(name))[1])));

create policy "cr_files_insert" on storage.objects for insert to authenticated
  with check (bucket_id in ('cr-attachments','import-files')
              and private.can_write_project(private.safe_uuid((storage.foldername(name))[1])));

create policy "cr_files_update" on storage.objects for update to authenticated
  using (bucket_id in ('cr-attachments','import-files')
         and private.can_write_project(private.safe_uuid((storage.foldername(name))[1])))
  with check (bucket_id in ('cr-attachments','import-files')
              and private.can_write_project(private.safe_uuid((storage.foldername(name))[1])));

create policy "cr_files_delete" on storage.objects for delete to authenticated
  using (bucket_id in ('cr-attachments','import-files')
         and private.can_write_project(private.safe_uuid((storage.foldername(name))[1])));
