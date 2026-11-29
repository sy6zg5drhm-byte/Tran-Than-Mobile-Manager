-- Includes V9.2 storage setup; run on existing V9 database.
-- Run once after setup-v9.sql. No existing records are deleted.
begin;
insert into storage.buckets(id,name,public) values ('tt-photos','tt-photos',false) on conflict(id) do nothing;
drop policy if exists tt_photo_read on storage.objects;
create policy tt_photo_read on storage.objects for select to authenticated using (bucket_id='tt-photos' and (storage.foldername(name))[1]=(select public.my_shop())::text);
drop policy if exists tt_photo_insert on storage.objects;
create policy tt_photo_insert on storage.objects for insert to authenticated with check (bucket_id='tt-photos' and (storage.foldername(name))[1]=(select public.my_shop())::text);
commit;
begin;
create or replace function public.tt_usage() returns jsonb language plpgsql security definer set search_path=pg_catalog,public,storage as $$
declare sh uuid; b bigint; begin
 sh:=public.my_shop(); if sh is null or not public.is_owner() then raise exception 'Owner required'; end if;
 select coalesce(sum(case when metadata->>'size' ~ '^[0-9]+$' then (metadata->>'size')::bigint else 0 end),0) into b from storage.objects where bucket_id='tt-photos' and split_part(name,'/',1)=sh::text;
 return jsonb_build_object('database_bytes',pg_database_size(current_database()),'photo_bytes',b);
end $$;
revoke all on function public.tt_usage() from public,anon;
grant execute on function public.tt_usage() to authenticated;
-- Compare-and-swap migration: only replace the exact unchanged record, preserving business version.
create or replace function public.tt_photo_migrate(p_store text,p_id text,p_seq bigint,p_data jsonb) returns boolean language plpgsql security definer set search_path=pg_catalog,public as $$
declare sh uuid; old jsonb; begin
 sh:=public.my_shop(); if sh is null or not public.is_owner() then raise exception 'Owner required'; end if;
 perform pg_advisory_xact_lock(hashtextextended(sh::text,0));
 select data into old from public.records where shop_id=sh and store=p_store and id=p_id and seq=p_seq;
 if not found then return false; end if;
 -- Validate that only inline image strings changed, and referenced objects exist.
 if not public.tt_photo_equivalent(old,p_data,sh) then raise exception 'Invalid photo migration'; end if;
 update public.records set data=p_data,updated=updated+1 where shop_id=sh and store=p_store and id=p_id and seq=p_seq;
 return found;
end $$;
create or replace function public.tt_photo_equivalent(a jsonb,b jsonb,sh uuid) returns boolean language plpgsql stable security invoker set search_path=pg_catalog,public,storage as $$
declare k text; i integer; s text; target text; begin
 if a=b then return true; end if;
 if jsonb_typeof(a)='object' and jsonb_typeof(b)='object' then
 if (select array_agg(key order by key) from jsonb_object_keys(a) as t(key)) is distinct from (select array_agg(key order by key) from jsonb_object_keys(b) as t(key)) then return false; end if;
 for k in select jsonb_object_keys(a) loop if not public.tt_photo_equivalent(a->k,b->k,sh) then return false; end if; end loop; return true;
 elsif jsonb_typeof(a)='array' and jsonb_typeof(b)='array' then
 if jsonb_array_length(a)<>jsonb_array_length(b) then return false; end if;
 for i in 0..jsonb_array_length(a)-1 loop if not public.tt_photo_equivalent(a->i,b->i,sh) then return false; end if; end loop; return true;
 elsif jsonb_typeof(a)='string' and jsonb_typeof(b)='string' then
 s:=a#>>'{}'; target:=b#>>'{}';
 return s ~ '^data:image/(jpeg|png|webp);base64,' and target ~ ('^ttphoto:'||sh::text||'/[a-f0-9]{64}$') and exists(select 1 from storage.objects where bucket_id='tt-photos' and name=substring(target from 9));
 end if; return false;
end $$;
revoke all on function public.tt_photo_equivalent(jsonb,jsonb,uuid) from public,anon,authenticated;
revoke all on function public.tt_photo_migrate(text,text,bigint,jsonb) from public,anon;
grant execute on function public.tt_photo_migrate(text,text,bigint,jsonb) to authenticated;
commit;
