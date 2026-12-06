-- Run AFTER supabase-schema.sql. Safe to re-run.
alter table profiles add column if not exists banned boolean not null default false;

-- input limits (NOT VALID = applies to new/changed rows only)
alter table profiles drop constraint if exists p_chk;
alter table profiles add constraint p_chk check (username ~ '^[A-Za-z0-9_.]{3,20}$' and char_length(display_name) between 1 and 40
  and char_length(coalesce(bio,''))<=300 and (avatar_url is null or (avatar_url ~ '^https://' and char_length(avatar_url)<=500))) not valid;
alter table news drop constraint if exists n_chk;
alter table news add constraint n_chk check (char_length(title) between 1 and 120 and char_length(coalesce(body,''))<=2000) not valid;
alter table site_config drop constraint if exists c_chk;
alter table site_config add constraint c_chk check (key in ('announce','bg','menu') and pg_column_size(value)<20000) not valid;

create or replace function is_staff() returns boolean language sql security definer stable set search_path=public as
$$ select exists(select 1 from profiles where id=auth.uid() and role in ('staff','ceo') and not banned) $$;

-- sign-up trigger: sanitise the username, CEO email gets ceo
create or replace function handle_new_user() returns trigger language plpgsql security definer set search_path=public as $$
declare u text := left(regexp_replace(coalesce(new.raw_user_meta_data->>'username', split_part(new.email,'@',1)),'[^A-Za-z0-9_.]','','g'),20);
begin
  if length(u)<3 then u := 'user'||substr(new.id::text,1,6); end if;
  insert into profiles(id,username,display_name,role) values(new.id,u,
    left(coalesce(nullif(new.raw_user_meta_data->>'display_name',''),u),40),
    case when lower(new.email)='luminaethercompany@gmail.com' then 'ceo' else 'member' end)
  on conflict (id) do nothing;
  return new;
end $$;

-- roles/bans: only CEO; ceo role is fixed; CEO cannot be demoted or banned (SQL editor/service role is exempt)
create or replace function guard_role() returns trigger language plpgsql as $$
begin
  if auth.uid() is not null then
    if (new.role is distinct from old.role or new.banned is distinct from old.banned) and not is_ceo() then raise exception 'only CEO'; end if;
    if new.role='ceo' and old.role<>'ceo' then raise exception 'ceo role is fixed'; end if;
    if old.role='ceo' and (new.role<>'ceo' or new.banned) then raise exception 'cannot demote CEO'; end if;
  end if;
  return new;
end $$;

drop policy if exists "edit own profile" on profiles;
create policy "edit own profile" on profiles for update using ((auth.uid()=id and not banned) or is_ceo());
drop policy if exists "staff posts news" on news;
create policy "staff posts news" on news for insert with check (is_staff() and author=auth.uid());

-- news flood limit: 5 posts per minute per author
create or replace function news_rate() returns trigger language plpgsql as $$
begin
  if (select count(*) from news where author=new.author and created_at>now()-interval '1 minute')>=5 then raise exception 'slow down'; end if;
  return new;
end $$;
drop trigger if exists news_rate_t on news;
create trigger news_rate_t before insert on news for each row execute function news_rate();

-- audit log (CEO read-only)
create table if not exists audit_log(id bigint generated always as identity primary key, at timestamptz default now(), actor uuid default auth.uid(), tbl text, op text, detail jsonb);
alter table audit_log enable row level security;
drop policy if exists "ceo reads audit" on audit_log;
create policy "ceo reads audit" on audit_log for select using (is_ceo());
create or replace function audit() returns trigger language plpgsql security definer set search_path=public as $$
begin insert into audit_log(tbl,op,detail) values(tg_table_name,tg_op,to_jsonb(coalesce(new,old))-'bio'); return coalesce(new,old); end $$;
drop trigger if exists audit_cfg on site_config;  create trigger audit_cfg  after insert or update or delete on site_config for each row execute function audit();
drop trigger if exists audit_news on news;        create trigger audit_news after delete on news for each row execute function audit();
drop trigger if exists audit_prof on profiles;    create trigger audit_prof after update of role,banned on profiles for each row execute function audit();
