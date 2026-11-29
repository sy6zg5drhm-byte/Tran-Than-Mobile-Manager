-- TT Mobile Manager V4 - dán toàn bộ file này vào Supabase > SQL Editor > Run
create table if not exists shops(id uuid primary key default gen_random_uuid(), name text not null, created_at timestamptz default now());
create table if not exists members(user_id uuid references auth.users on delete cascade, shop_id uuid references shops on delete cascade, role text not null check(role in('owner','staff')), name text, primary key(user_id,shop_id));
create table if not exists records(shop_id uuid references shops on delete cascade, store text not null, id text not null, data jsonb not null, updated bigint not null, primary key(shop_id,store,id));
create index if not exists records_updated on records(shop_id,updated);
alter table shops enable row level security; alter table members enable row level security; alter table records enable row level security;
create or replace function my_shop() returns uuid language sql stable security definer set search_path=public as $$ select shop_id from members where user_id=auth.uid() limit 1 $$;
create or replace function is_owner() returns boolean language sql stable security definer set search_path=public as $$ select exists(select 1 from members where user_id=auth.uid() and role='owner') $$;
drop policy if exists m_sel on members; create policy m_sel on members for select using (user_id=auth.uid());
drop policy if exists s_sel on shops; create policy s_sel on shops for select using (id=my_shop());
-- Nhân viên không đọc/ghi được sổ ngày và phiếu nhập. Không có quyền xóa: lịch sử được giữ vĩnh viễn.
drop policy if exists r_sel on records; create policy r_sel on records for select using (shop_id=my_shop() and (store not in('days','purchases') or is_owner()));
drop policy if exists r_ins on records; create policy r_ins on records for insert with check (shop_id=my_shop() and (store not in('days','purchases') or is_owner()));
drop policy if exists r_upd on records; create policy r_upd on records for update using (shop_id=my_shop() and (store not in('days','purchases') or is_owner())) with check (shop_id=my_shop());
-- BƯỚC 5: sau khi tạo người dùng ở Authentication > Users, thay <UUID-NGUOI-DUNG> rồi chạy riêng đoạn dưới:
-- with s as (insert into shops(name) values('TT Mobile') returning id)
-- insert into members(user_id,shop_id,role,name) select '<UUID-NGUOI-DUNG>', id, 'owner', 'Chủ cửa hàng' from s;
-- Thêm nhân viên (dùng đúng shop_id của cửa hàng, xem bảng shops):
-- insert into members(user_id,shop_id,role,name) values('<UUID-NHAN-VIEN>','<SHOP-ID>','staff','Tên nhân viên');
-- TT Mobile Manager V5 - migration. Chạy MỘT LẦN trong Supabase > SQL Editor (an toàn khi chạy lại).
alter table records add column if not exists seq bigint;
create sequence if not exists records_seq;
update records set seq=nextval('records_seq') where seq is null;
create index if not exists records_seq_idx on records(shop_id,seq);
create or replace function records_touch() returns trigger language plpgsql as $$
begin
  -- Không cho bản ghi cũ ghi đè bản mới; ghi trùng y hệt thì bỏ qua (chống vòng lặp đồng bộ và trùng giao dịch)
  if tg_op='UPDATE' and new.updated<=old.updated then return null; end if;
  new.seq:=nextval('records_seq'); return new;
end $$;
drop trigger if exists records_touch on records;
create trigger records_touch before insert or update on records for each row execute function records_touch();
-- TT Mobile Manager V5 - migration. Chạy MỘT LẦN trong Supabase > SQL Editor (an toàn khi chạy lại).
alter table records add column if not exists seq bigint;
create sequence if not exists records_seq;
update records set seq=nextval('records_seq') where seq is null;
create index if not exists records_seq_idx on records(shop_id,seq);
create or replace function records_touch() returns trigger language plpgsql as $$
begin
  -- Không cho bản ghi cũ ghi đè bản mới; ghi trùng y hệt thì bỏ qua (chống vòng lặp đồng bộ và trùng giao dịch)
  if tg_op='UPDATE' and new.updated<=old.updated then return null; end if;
  new.seq:=nextval('records_seq'); return new;
end $$;
drop trigger if exists records_touch on records;
create trigger records_touch before insert or update on records for each row execute function records_touch();
-- Run after migration-v5.sql. All devices must upgrade together.
begin;
create table if not exists public.tt_batches(shop_id uuid references public.shops(id), id uuid, actor uuid, primary key(shop_id,id));
alter table public.tt_batches enable row level security;
create or replace function public.tt_commit(batch_id uuid, rows jsonb) returns void language plpgsql security definer set search_path=public as $$
declare sh uuid; who text; own boolean; r jsonb; p text; balance numeric; change numeric; olddata jsonb; d jsonb; k text;
begin
 select shop_id,name,role='owner' into sh,who,own from members where user_id=auth.uid() limit 1;
 if sh is null then raise exception 'No shop membership'; end if;
 perform pg_advisory_xact_lock(hashtextextended(sh::text,0));
 if exists(select 1 from tt_batches where shop_id=sh and id=batch_id) then return; end if;
 if jsonb_typeof(rows)<>'array' or jsonb_array_length(rows)=0 then raise exception 'Invalid batch'; end if;
 for r in select value from jsonb_array_elements(rows) loop
 k:=r->>'store'; d:=r->'data';
 if k not in ('products','purchases','sales','ledger','journal','repairs','days','devices') or r->>'id' is distinct from d->>'id' then raise exception 'Invalid record'; end if;
 if not own and k in ('days','purchases') then raise exception 'Owner required'; end if;
 if k in ('repairs','sales','days','journal','products','purchases') then
 select data into olddata from records where shop_id=sh and store=k and id=r->>'id';
 if not (r ? 'base') or (olddata->>'_u') is distinct from (r->>'base') then raise exception 'Version conflict: % %',k,r->>'id'; end if;
 end if;
 if k='sales' and exists(select 1 from records where shop_id=sh and store=k and id=r->>'id') and exists(select 1 from jsonb_array_elements(rows) x where x->>'store'='ledger' and x->'data'->>'type'='Bán hàng') then raise exception 'Duplicate sale'; end if;
 if k='ledger' and exists(select 1 from records where shop_id=sh and store=k and id=r->>'id') then raise exception 'Duplicate ledger'; end if;
 if k='ledger' and not own and (d->>'delta')::numeric>0 and d->>'type' not in ('Hoàn hàng','Khôi phục hàng lỗi') then raise exception 'Owner required for stock intake'; end if;
 end loop;
 for p,change in select value->'data'->>'pid',sum((value->'data'->>'delta')::numeric) from jsonb_array_elements(rows) where value->>'store'='ledger' group by 1 loop
 select coalesce(sum((data->>'delta')::numeric),0) into balance from records where shop_id=sh and store='ledger' and data->>'pid'=p;
 if balance+change<0 then raise exception 'Stock conflict: % (available %, change %)',p,balance,change; end if;
 end loop;
 for r in select value from jsonb_array_elements(rows) loop
 k:=r->>'store'; d:=r->'data';
 
 d:=jsonb_set(d,'{account_actor}',to_jsonb(auth.uid()::text));
 insert into records(shop_id,store,id,data,updated) values(sh,k,r->>'id',d,(extract(epoch from clock_timestamp())*1000)::bigint)
 on conflict(shop_id,store,id) do update set data=excluded.data,updated=greatest(records.updated+1,excluded.updated);
 end loop;
 insert into tt_batches values(sh,batch_id,auth.uid());
end $$;
revoke all on function public.tt_commit(uuid,jsonb) from public;
grant execute on function public.tt_commit(uuid,jsonb) to authenticated;
-- Prevent old clients from bypassing the stock check.
drop policy if exists r_ins on public.records;
drop policy if exists r_upd on public.records;
commit;
-- Explicit API grants for newer Supabase projects; RLS still applies.
grant usage on schema public to authenticated;
grant select on public.shops, public.members, public.records to authenticated;
revoke insert, update, delete on public.records from anon, authenticated;

-- V9: enforce unique in-stock phone IMEI across devices.
create unique index if not exists tt_phone_imei_unique on public.records(shop_id, (lower(trim(data->>'imei')))) where store='products' and data->>'dept'='may' and coalesce(data->>'imei','')<>'' and (data->>'stock')::numeric>0;
