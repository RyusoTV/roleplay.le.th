-- Run AFTER supabase-setup / hardening / v2-content / v3-media / fix-profile. Safe to re-run.

-- 1) site_config keys used by the new windows
alter table public.site_config drop constraint if exists c_chk;
alter table public.site_config add constraint c_chk check (
  key in ('announce','bg','menu','hero','works','hobbies','links','skills','journey','contacts','icon','loader','music','badge','feed',
          'shop','sp_info','sp_pay','sp_prize','texts')
  and pg_column_size(value) < 20000) not valid;

-- 2) Samphatsara announcements (staff post, CEO deletes)
create table if not exists public.sp_posts(
  id bigint generated always as identity primary key,
  title text not null check (char_length(title) between 1 and 120),
  body text check (char_length(coalesce(body,'')) <= 2000),
  author uuid references public.profiles(id) on delete set null, author_name text,
  created_at timestamptz not null default now());
alter table public.sp_posts enable row level security;
drop policy if exists "sp posts read" on public.sp_posts;   create policy "sp posts read" on public.sp_posts for select using (true);
drop policy if exists "sp posts write" on public.sp_posts;  create policy "sp posts write" on public.sp_posts for insert with check (public.is_staff() and author = auth.uid());
drop policy if exists "sp posts del" on public.sp_posts;    create policy "sp posts del" on public.sp_posts for delete using (public.is_ceo());

-- 3) lottery: numbers are drawn on the server (nobody can pick them); only staff can call sp_draw()
create table if not exists public.sp_lottery(
  id bigint generated always as identity primary key,
  drawn_at timestamptz not null default now(), drawn_by uuid, name text,
  p1 text not null, p2 text not null, p3 text not null, f3 text not null, f2 text not null, l3 text not null, l2 text not null);
alter table public.sp_lottery enable row level security;
drop policy if exists "sp lottery read" on public.sp_lottery; create policy "sp lottery read" on public.sp_lottery for select using (true);
create or replace function public.sp_draw() returns public.sp_lottery language plpgsql security definer set search_path=public as $$
declare r public.sp_lottery; a text; b text; c text;
begin
  if not public.is_staff() then raise exception 'staff only'; end if;
  if exists (select 1 from public.sp_lottery where drawn_at > now() - interval '30 seconds') then raise exception 'slow down'; end if;
  loop
    a := lpad(floor(random()*1000000)::int::text,6,'0'); b := lpad(floor(random()*1000000)::int::text,6,'0'); c := lpad(floor(random()*1000000)::int::text,6,'0');
    exit when a<>b and a<>c and b<>c;
  end loop;
  insert into public.sp_lottery(drawn_by,name,p1,p2,p3,f3,f2,l3,l2) values(auth.uid(),(select display_name from public.profiles where id=auth.uid()),
    a,b,c, lpad(floor(random()*1000)::int::text,3,'0'), lpad(floor(random()*100)::int::text,2,'0'), lpad(floor(random()*1000)::int::text,3,'0'), lpad(floor(random()*100)::int::text,2,'0'))
  returning * into r;
  return r;
end $$;
revoke all on function public.sp_draw() from public; grant execute on function public.sp_draw() to authenticated;

-- 4) applications (form proof + payment). Users see only their own rows; staff see all.
create table if not exists public.sp_apply(
  id bigint generated always as identity primary key,
  uid uuid not null default auth.uid() references public.profiles(id) on delete cascade, name text,
  items jsonb not null default '{}'::jsonb check (pg_column_size(items) < 500),
  total int not null default 0 check (total between 0 and 100),
  method text check (method in ('promptpay','truemoney')),
  form_proof text, pay_proof text,
  gift_link text check (gift_link is null or gift_link ~ '^https://gift\.truemoney\.com/'),
  status text not null default 'form' check (status in ('form','pending','approved','rejected')),
  created_at timestamptz not null default now(), updated_at timestamptz not null default now());
alter table public.sp_apply enable row level security;
create or replace function public.sp_apply_guard() returns trigger language plpgsql security definer set search_path=public as $$
begin
  if tg_op = 'INSERT' then
    if exists (select 1 from public.profiles where id=new.uid and banned) then raise exception 'not allowed'; end if;
    if (select count(*) from public.sp_apply where uid=new.uid and created_at > now() - interval '1 day') >= 5 then raise exception 'slow down'; end if;
    new.name := (select display_name from public.profiles where id=new.uid);
  end if;
  new.updated_at := now();
  return new;
end $$;
drop trigger if exists sp_apply_guard_t on public.sp_apply;
create trigger sp_apply_guard_t before insert or update on public.sp_apply for each row execute function public.sp_apply_guard();
drop policy if exists "sp apply read" on public.sp_apply;
create policy "sp apply read" on public.sp_apply for select using (uid = auth.uid() or public.is_staff());
drop policy if exists "sp apply insert" on public.sp_apply;
create policy "sp apply insert" on public.sp_apply for insert with check (uid = auth.uid() and status = 'form' and (form_proof is null or form_proof like auth.uid()::text || '/%'));
drop policy if exists "sp apply own update" on public.sp_apply;
create policy "sp apply own update" on public.sp_apply for update using (uid = auth.uid() and status in ('form','pending','rejected'))
  with check (uid = auth.uid() and status in ('form','pending') and (pay_proof is null or pay_proof like auth.uid()::text || '/%') and (form_proof is null or form_proof like auth.uid()::text || '/%'));
drop policy if exists "sp apply staff update" on public.sp_apply;
create policy "sp apply staff update" on public.sp_apply for update using (public.is_staff()) with check (public.is_staff());

-- 5) private bucket for proof images: owner uploads into their own folder; owner + staff can read; only CEO deletes
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values ('sp-proof','sp-proof',false,5242880,array['image/png','image/jpeg','image/webp'])
on conflict (id) do update set public=false, file_size_limit=excluded.file_size_limit, allowed_mime_types=excluded.allowed_mime_types;
drop policy if exists "sp proof insert" on storage.objects;
create policy "sp proof insert" on storage.objects for insert with check (bucket_id='sp-proof' and (storage.foldername(name))[1] = auth.uid()::text);
drop policy if exists "sp proof read" on storage.objects;
create policy "sp proof read" on storage.objects for select using (bucket_id='sp-proof' and ((storage.foldername(name))[1] = auth.uid()::text or public.is_staff()));
drop policy if exists "sp proof delete" on storage.objects;
create policy "sp proof delete" on storage.objects for delete using (bucket_id='sp-proof' and public.is_ceo());

-- 6) realtime
do $$ declare t text; begin
  foreach t in array array['sp_posts','sp_lottery','sp_apply'] loop
    begin execute format('alter publication supabase_realtime add table public.%I', t);
    exception when duplicate_object then null; end;
  end loop;
end $$;
