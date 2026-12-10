-- Private user media bucket. Objects are always stored under <auth.uid()>/<uuid>.<ext>.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'user-media-private',
  'user-media-private',
  false,
  262144000,
  array['audio/mpeg','audio/wav','audio/x-wav','audio/mp4','audio/aac','audio/ogg','audio/flac','video/mp4','video/quicktime','video/webm']
)
on conflict (id) do update set
  public = false,
  file_size_limit = excluded.file_size_limit,
  allowed_mime_types = excluded.allowed_mime_types;

-- Restrict project and profile operations to authenticated owners.
drop policy if exists "profiles_read_own" on public.profiles;
drop policy if exists "profiles_update_own" on public.profiles;
create policy "profiles_read_own" on public.profiles for select to authenticated using ((select auth.uid()) = id);
create policy "profiles_update_own" on public.profiles for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

drop policy if exists "projects_all_own" on public.projects;
create policy "projects_select_own" on public.projects for select to authenticated using ((select auth.uid()) = user_id);
create policy "projects_insert_own" on public.projects for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "projects_update_own" on public.projects for update to authenticated using ((select auth.uid()) = user_id) with check ((select auth.uid()) = user_id);
create policy "projects_delete_own" on public.projects for delete to authenticated using ((select auth.uid()) = user_id);

-- Storage authorization is folder-based; no public URLs are created.
create policy "user_media_insert_own_folder" on storage.objects
for insert to authenticated
with check (bucket_id = 'user-media-private' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "user_media_read_own_folder" on storage.objects
for select to authenticated
using (bucket_id = 'user-media-private' and (storage.foldername(name))[1] = (select auth.uid()::text));

create policy "user_media_delete_own_folder" on storage.objects
for delete to authenticated
using (bucket_id = 'user-media-private' and (storage.foldername(name))[1] = (select auth.uid()::text));

-- Metadata rows are private and tied to the same owner as the Storage path.
drop policy if exists "assets_read_own" on public.audio_assets;
drop policy if exists "assets_insert_own" on public.audio_assets;
drop policy if exists "assets_delete_own" on public.audio_assets;
create policy "assets_read_own" on public.audio_assets for select to authenticated using ((select auth.uid()) = user_id);
create policy "assets_insert_own" on public.audio_assets for insert to authenticated with check ((select auth.uid()) = user_id);
create policy "assets_delete_own" on public.audio_assets for delete to authenticated using ((select auth.uid()) = user_id);
