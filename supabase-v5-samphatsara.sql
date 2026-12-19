-- LuminaEther v3.5 · run in Supabase SQL editor AFTER supabase-v4-samphatsara.sql. Safe to re-run.
-- Part A fixes sign-up. Part B adds seasons, characters, ID cards, 50-seat limit.

------------------------------------------------------------------ A) SIGN-UP FIX
-- A1. The profile trigger can never block a sign-up again (duplicate usernames get a suffix; any other error is swallowed
--     and the app repairs the profile with ensure_my_profile() right after login).
create or replace function public.handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare base text; u text; dn text; i int := 0;
begin
  base := left(regexp_replace(coalesce(nullif(new.raw_user_meta_data->>'username',''), split_part(coalesce(new.email,''),'@',1)),'[^A-Za-z0-9_.]','','g'),20);
  if length(base) < 3 then base := 'user'||substr(replace(new.id::text,'-',''),1,8); end if;
  u := base;
  while exists(select 1 from public.profiles where lower(username)=lower(u)) and i < 5 loop
    u := left(base,11)||'_'||substr(md5(new.id::text||i::text||clock_timestamp()::text),1,8); i := i+1;
  end loop;
  dn := left(coalesce(nullif(new.raw_user_meta_data->>'display_name',''),u),40);
  insert into public.profiles(id,username,display_name,role)
    values(new.id,u,dn,case when lower(new.email)='luminaethercompany@gmail.com' then 'ceo' else 'member' end)
    on conflict (id) do nothing;
  return new;
exception when others then
  raise warning 'handle_new_user skipped: %', sqlerrm;
  return new;
end $$;

do $$ begin
  if not exists (select 1 from pg_trigger t join pg_proc p on p.oid=t.tgfoid
                 where t.tgrelid='auth.users'::regclass and p.proname='handle_new_user' and not t.tgisinternal) then
    create trigger on_auth_user_created after insert on auth.users for each row execute function public.handle_new_user();
  end if;
end $$;

-- A2. case-insensitive unique usernames (skipped with a notice if old data already collides)
do $$ begin
  create unique index if not exists profiles_username_lower on public.profiles (lower(username));
exception when others then raise notice 'profiles_username_lower skipped: %', sqlerrm; end $$;

-- A3. live username check (works before login)
create or replace function public.username_available(u text) returns boolean language sql stable security definer set search_path=public as
$$ select not exists(select 1 from public.profiles where lower(username)=lower(u)) $$;
grant execute on function public.username_available(text) to anon, authenticated;

-- A4. repair: create my own profile if it is missing (called by the app after sign-up / login)
create or replace function public.ensure_my_profile() returns public.profiles language plpgsql security definer set search_path=public as $$
declare r public.profiles; au auth.users; base text; u text; i int := 0;
begin
  if auth.uid() is null then raise exception 'not signed in'; end if;
  select * into r from public.profiles where id=auth.uid();
  if found then return r; end if;
  select * into au from auth.users where id=auth.uid();
  base := left(regexp_replace(coalesce(nullif(au.raw_user_meta_data->>'username',''), split_part(coalesce(au.email,''),'@',1)),'[^A-Za-z0-9_.]','','g'),20);
  if length(base) < 3 then base := 'user'||substr(replace(au.id::text,'-',''),1,8); end if;
  u := base;
  while exists(select 1 from public.profiles where lower(username)=lower(u)) and i < 5 loop
    u := left(base,11)||'_'||substr(md5(au.id::text||i::text||clock_timestamp()::text),1,8); i := i+1;
  end loop;
  insert into public.profiles(id,username,display_name,role)
    values(au.id,u,left(coalesce(nullif(au.raw_user_meta_data->>'display_name',''),u),40),
           case when lower(au.email)='luminaethercompany@gmail.com' then 'ceo' else 'member' end)
    on conflict (id) do nothing;
  select * into r from public.profiles where id=auth.uid();
  return r;
end $$;
revoke all on function public.ensure_my_profile() from public; grant execute on function public.ensure_my_profile() to authenticated;

-- A5. back-fill any auth user that still has no profile
insert into public.profiles(id,username,display_name,role)
select u.id,
  case when exists(select 1 from public.profiles p where lower(p.username)=lower(left(regexp_replace(coalesce(u.raw_user_meta_data->>'username',split_part(u.email,'@',1)),'[^A-Za-z0-9_.]','','g'),20)))
         or length(left(regexp_replace(coalesce(u.raw_user_meta_data->>'username',split_part(u.email,'@',1)),'[^A-Za-z0-9_.]','','g'),20))<3
       then 'user'||substr(replace(u.id::text,'-',''),1,8)
       else left(regexp_replace(coalesce(u.raw_user_meta_data->>'username',split_part(u.email,'@',1)),'[^A-Za-z0-9_.]','','g'),20) end,
  left(coalesce(nullif(u.raw_user_meta_data->>'display_name',''),split_part(u.email,'@',1)),40),
  case when lower(u.email)='luminaethercompany@gmail.com' then 'ceo' else 'member' end
from auth.users u where not exists(select 1 from public.profiles p where p.id=u.id)
on conflict do nothing;

------------------------------------------------------------------ B) SAMPHATSARA SEASONS
create table if not exists public.sp_seasons(
  id bigint generated always as identity primary key,
  name text not null check (char_length(name) between 1 and 40),
  capacity int not null default 50 check (capacity between 1 and 500),
  is_open boolean not null default true,
  opened_at timestamptz not null default now(), closed_at timestamptz, opened_by uuid);
create unique index if not exists sp_seasons_one_open on public.sp_seasons(is_open) where is_open;
alter table public.sp_seasons enable row level security;
drop policy if exists "sp seasons read" on public.sp_seasons; create policy "sp seasons read" on public.sp_seasons for select using (true);
insert into public.sp_seasons(name) select 'Ss1' where not exists (select 1 from public.sp_seasons);

alter table public.sp_apply add column if not exists season_id bigint references public.sp_seasons(id);
alter table public.sp_apply add column if not exists joined boolean not null default false;
alter table public.sp_apply add column if not exists joined_at timestamptz;
update public.sp_apply set season_id=(select min(id) from public.sp_seasons) where season_id is null;
do $$ begin create unique index if not exists sp_apply_uid_season on public.sp_apply(uid, season_id);
exception when others then raise notice 'sp_apply_uid_season skipped: %', sqlerrm; end $$;

-- staff opens a new season (closes the old one; every old application stays in its own season, characters are kept)
create or replace function public.sp_open_season(p_name text, p_cap int default 50) returns public.sp_seasons language plpgsql security definer set search_path=public as $$
declare r public.sp_seasons;
begin
  if not public.is_staff() then raise exception 'staff only'; end if;
  if char_length(trim(coalesce(p_name,''))) not between 1 and 40 then raise exception 'bad name'; end if;
  update public.sp_seasons set is_open=false, closed_at=now() where is_open;
  insert into public.sp_seasons(name,capacity,opened_by) values(trim(p_name), greatest(1,least(coalesce(p_cap,50),500)), auth.uid()) returning * into r;
  return r;
end $$;
create or replace function public.sp_close_season() returns void language plpgsql security definer set search_path=public as $$
begin
  if not public.is_staff() then raise exception 'staff only'; end if;
  update public.sp_seasons set is_open=false, closed_at=now() where is_open;
end $$;
revoke all on function public.sp_open_season(text,int), public.sp_close_season() from public;
grant execute on function public.sp_open_season(text,int), public.sp_close_season() to authenticated;

create or replace function public.sp_season_stats() returns table(id bigint,name text,capacity int,is_open boolean,opened_at timestamptz,closed_at timestamptz,taken int,approved int)
language sql stable security definer set search_path=public as $$
  select s.id,s.name,s.capacity,s.is_open,s.opened_at,s.closed_at,
    (select count(*) from public.sp_apply a where a.season_id=s.id and a.status in ('pending','approved'))::int,
    (select count(*) from public.sp_apply a where a.season_id=s.id and a.status='approved')::int
  from public.sp_seasons s order by s.id desc $$;
grant execute on function public.sp_season_stats() to anon, authenticated;

------------------------------------------------------------------ C) CHARACTERS + ID CARDS
create table if not exists public.sp_characters(
  id bigint generated always as identity primary key,
  uid uuid not null unique references public.profiles(id) on delete cascade,
  img text, first_name text not null, last_name text not null, nickname text not null,
  age int, race text, history text, height_cm numeric(6,1), weight_kg numeric(6,1),
  role text, job text, weapon text, power text,
  country text not null, birthday date, gender text,
  status text not null default 'pending',
  approved_by text, approved_at timestamptz, created_season bigint,
  created_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  constraint sp_char_chk check (
    char_length(first_name) between 1 and 40 and char_length(last_name) between 1 and 40 and char_length(nickname) between 1 and 30
    and country in ('LUMENVALE','AURORIS','VALMORA','DRAKOR','SEREI','NOCTERRA','FROSTHOLD')
    and (gender is null or gender in ('ชาย','หญิง','อื่นๆ'))
    and status in ('pending','approved','rejected')
    and (age is null or age between 0 and 99999) and (height_cm is null or height_cm between 1 and 99999) and (weight_kg is null or weight_kg between 0 and 999999)
    and char_length(coalesce(race,''))<=60 and char_length(coalesce(role,''))<=80 and char_length(coalesce(job,''))<=80
    and char_length(coalesce(weapon,''))<=120 and char_length(coalesce(power,''))<=300 and char_length(coalesce(history,''))<=2500
    and (img is null or (img ~ '^https://' and char_length(img)<=600))));
alter table public.sp_characters enable row level security;
drop policy if exists "sp char read" on public.sp_characters;   create policy "sp char read" on public.sp_characters for select using (true);
drop policy if exists "sp char insert" on public.sp_characters; create policy "sp char insert" on public.sp_characters for insert with check (uid=auth.uid() and status='pending');
drop policy if exists "sp char update" on public.sp_characters; create policy "sp char update" on public.sp_characters for update using (uid=auth.uid() or public.is_staff()) with check (uid=auth.uid() or public.is_staff());
drop policy if exists "sp char delete" on public.sp_characters; create policy "sp char delete" on public.sp_characters for delete using (public.is_ceo());

create or replace function public.sp_char_guard() returns trigger language plpgsql security definer set search_path=public as $$
declare keys text[] := array['status','approved_by','approved_at','updated_at','created_at'];
begin
  if tg_op='INSERT' then
    if exists(select 1 from public.profiles where id=new.uid and banned) then raise exception 'not allowed'; end if;
    new.status:='pending'; new.approved_by:=null; new.approved_at:=null;
    new.created_season:=(select id from public.sp_seasons where is_open limit 1);
  else
    new.uid:=old.uid; new.created_season:=old.created_season; new.created_at:=old.created_at; new.updated_at:=now();
    if not public.is_staff() then
      if (to_jsonb(new) - keys) is distinct from (to_jsonb(old) - keys) then new.status:='pending'; new.approved_by:=null; new.approved_at:=null;
      else new.status:=old.status; new.approved_by:=old.approved_by; new.approved_at:=old.approved_at; end if;
    elsif new.status='approved' and old.status<>'approved' then
      new.approved_by:=coalesce((select display_name from public.profiles where id=auth.uid()),'LuminaEther Official'); new.approved_at:=now();
    elsif new.status<>'approved' then new.approved_by:=null; new.approved_at:=null; end if;
  end if;
  return new;
end $$;
drop trigger if exists sp_char_guard_t on public.sp_characters;
create trigger sp_char_guard_t before insert or update on public.sp_characters for each row execute function public.sp_char_guard();

-- ID numbers: 13 digits, Thai format with a valid check digit, always starting with 0 so it can never equal a real citizen ID.
-- Stored in a separate table so only the owner and staff can read it.
create table if not exists public.sp_card_ids(
  char_id bigint primary key references public.sp_characters(id) on delete cascade,
  uid uuid not null, id_no text not null unique, issued_at timestamptz not null default now());
alter table public.sp_card_ids enable row level security;
drop policy if exists "sp card read" on public.sp_card_ids;
create policy "sp card read" on public.sp_card_ids for select using (uid=auth.uid() or public.is_staff());

create or replace function public.sp_gen_idno() returns text language plpgsql as $$
declare d text; s int; k int; n text;
begin
  loop
    d := '0'||lpad(floor(random()*100000000000)::bigint::text,11,'0'); s := 0;
    for k in 1..12 loop s := s + substr(d,k,1)::int * (14-k); end loop;
    n := d || ((11 - s % 11) % 10)::text;
    exit when not exists(select 1 from public.sp_card_ids where id_no=n);
  end loop;
  return n;
end $$;
create or replace function public.sp_char_card() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into public.sp_card_ids(char_id,uid,id_no) values(new.id,new.uid,public.sp_gen_idno()) on conflict do nothing; return new; end $$;
drop trigger if exists sp_char_card_t on public.sp_characters;
create trigger sp_char_card_t after insert on public.sp_characters for each row execute function public.sp_char_card();
insert into public.sp_card_ids(char_id,uid,id_no) select c.id,c.uid,public.sp_gen_idno() from public.sp_characters c where not exists(select 1 from public.sp_card_ids x where x.char_id=c.id);

create or replace function public.sp_season_roster(p_season bigint) returns table(nickname text,first_name text,last_name text,country text,img text)
language sql stable security definer set search_path=public as $$
  select c.nickname,c.first_name,c.last_name,c.country,c.img from public.sp_apply a join public.sp_characters c on c.uid=a.uid
  where a.season_id=p_season and a.status='approved' order by a.updated_at $$;
grant execute on function public.sp_season_roster(bigint) to anon, authenticated;

------------------------------------------------------------------ D) APPLICATION GUARD (50-seat limit enforced on the server)
create or replace function public.sp_apply_guard() returns trigger language plpgsql security definer set search_path=public as $$
declare s public.sp_seasons; n int;
begin
  if tg_op='INSERT' then
    if exists(select 1 from public.profiles where id=new.uid and banned) then raise exception 'not allowed'; end if;
    if (select count(*) from public.sp_apply where uid=new.uid and created_at > now() - interval '1 day') >= 5 then raise exception 'slow down'; end if;
    new.name := (select display_name from public.profiles where id=new.uid);
    select * into s from public.sp_seasons where is_open limit 1;
    if not found then raise exception 'registration closed'; end if;
    new.season_id := s.id;
    perform pg_advisory_xact_lock(70011);
    select count(*) into n from public.sp_apply where season_id=s.id and status in ('pending','approved');
    if n >= s.capacity then raise exception 'season full'; end if;
  else
    new.season_id := old.season_id; new.uid := old.uid;
    if not public.is_staff() and new.status is distinct from old.status and (new.status not in ('form','pending') or old.status='approved') then raise exception 'not allowed'; end if;
    select * into s from public.sp_seasons where id=new.season_id;
    if not public.is_staff() and not s.is_open then raise exception 'season closed'; end if;
    if new.status in ('pending','approved') and old.status not in ('pending','approved') then
      if not exists(select 1 from public.sp_characters where uid=new.uid) then raise exception 'create character first'; end if;
      perform pg_advisory_xact_lock(70011);
      select count(*) into n from public.sp_apply where season_id=new.season_id and status in ('pending','approved') and id<>new.id;
      if n >= s.capacity then raise exception 'season full'; end if;
    end if;
  end if;
  if new.joined and (tg_op='INSERT' or not old.joined) then
    if new.status not in ('pending','approved') then raise exception 'complete payment first'; end if;
    new.joined_at := now();
  end if;
  new.updated_at := now();
  return new;
end $$;

drop policy if exists "sp apply own join" on public.sp_apply;
create policy "sp apply own join" on public.sp_apply for update using (uid=auth.uid() and status in ('pending','approved')) with check (uid=auth.uid());

-- approving an application also approves the player's character card
create or replace function public.sp_apply_approved() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if new.status='approved' and old.status is distinct from 'approved' then
    update public.sp_characters set status='approved' where uid=new.uid and status<>'approved';
  end if;
  return new;
end $$;
drop trigger if exists sp_apply_approved_t on public.sp_apply;
create trigger sp_apply_approved_t after update of status on public.sp_apply for each row execute function public.sp_apply_approved();

------------------------------------------------------------------ E) STORAGE + REALTIME + CONFIG KEYS
insert into storage.buckets (id,name,public,file_size_limit,allowed_mime_types)
values ('sp-char','sp-char',true,3145728,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=true, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "sp char img read" on storage.objects;   create policy "sp char img read" on storage.objects for select using (bucket_id='sp-char');
drop policy if exists "sp char img insert" on storage.objects; create policy "sp char img insert" on storage.objects for insert with check (bucket_id='sp-char' and (storage.foldername(name))[1]=auth.uid()::text);
drop policy if exists "sp char img delete" on storage.objects; create policy "sp char img delete" on storage.objects for delete using (bucket_id='sp-char' and ((storage.foldername(name))[1]=auth.uid()::text or public.is_ceo()));

do $$ declare t text; begin
  foreach t in array array['sp_characters','sp_seasons'] loop
    begin execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; end;
  end loop;
end $$;
