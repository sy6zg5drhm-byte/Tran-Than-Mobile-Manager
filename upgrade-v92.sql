-- Run once after setup-v9.sql. No existing records are deleted.
begin;
insert into storage.buckets(id,name,public) values ('tt-photos','tt-photos',false) on conflict(id) do nothing;
drop policy if exists tt_photo_read on storage.objects;
create policy tt_photo_read on storage.objects for select to authenticated using (bucket_id='tt-photos' and (storage.foldername(name))[1]=(select public.my_shop())::text);
drop policy if exists tt_photo_insert on storage.objects;
create policy tt_photo_insert on storage.objects for insert to authenticated with check (bucket_id='tt-photos' and (storage.foldername(name))[1]=(select public.my_shop())::text);
commit;
