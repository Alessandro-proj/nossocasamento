insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'couple-media',
  'couple-media',
  false,
  10485760,
  array['image/jpeg', 'image/png', 'image/webp', 'image/avif']
)
on conflict (id) do update
set
  public = false,
  file_size_limit = 10485760,
  allowed_mime_types = array['image/jpeg', 'image/png', 'image/webp', 'image/avif'];

drop policy if exists "couple_media_select_members" on storage.objects;
create policy "couple_media_select_members"
on storage.objects for select to authenticated
using (
  bucket_id = 'couple-media'
  and (storage.foldername(name))[1] = 'couples'
  and (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_couple_member(((storage.foldername(name))[2])::uuid)
);

drop policy if exists "couple_media_insert_members" on storage.objects;
create policy "couple_media_insert_members"
on storage.objects for insert to authenticated
with check (
  bucket_id = 'couple-media'
  and owner = auth.uid()
  and (storage.foldername(name))[1] = 'couples'
  and (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_couple_member(((storage.foldername(name))[2])::uuid)
  and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'avif')
);

drop policy if exists "couple_media_update_members" on storage.objects;
create policy "couple_media_update_members"
on storage.objects for update to authenticated
using (
  bucket_id = 'couple-media'
  and (storage.foldername(name))[1] = 'couples'
  and (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_couple_member(((storage.foldername(name))[2])::uuid)
)
with check (
  bucket_id = 'couple-media'
  and (storage.foldername(name))[1] = 'couples'
  and (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_couple_member(((storage.foldername(name))[2])::uuid)
  and lower(storage.extension(name)) in ('jpg', 'jpeg', 'png', 'webp', 'avif')
);

drop policy if exists "couple_media_delete_members" on storage.objects;
create policy "couple_media_delete_members"
on storage.objects for delete to authenticated
using (
  bucket_id = 'couple-media'
  and (storage.foldername(name))[1] = 'couples'
  and (storage.foldername(name))[2] ~* '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
  and public.is_couple_member(((storage.foldername(name))[2])::uuid)
);
