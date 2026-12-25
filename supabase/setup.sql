-- Growth Quest storage. Paste the whole file into Supabase > SQL Editor and Run. Safe to run again.
create table if not exists public.children (
  id uuid primary key default gen_random_uuid(),
  parent_id uuid not null default auth.uid() references auth.users on delete cascade,
  name text not null check (length(name) between 1 and 30),
  avatar text not null default '🚀',
  created_at timestamptz not null default now());
create table if not exists public.devices (
  user_id uuid primary key references auth.users on delete cascade,
  child_id uuid not null references public.children on delete cascade,
  created_at timestamptz not null default now());
create table if not exists public.codes (
  code text primary key,
  child_id uuid not null references public.children on delete cascade,
  expires_at timestamptz not null);
create table if not exists public.attempts (user_id uuid not null, at timestamptz not null default now());
create table if not exists public.events (
  id uuid primary key,
  child_id uuid not null references public.children on delete cascade,
  role text not null check (role in ('parent','child')),
  type text not null,
  payload jsonb not null default '{}' check (pg_column_size(payload) < 200000),
  ts timestamptz not null,
  created_at timestamptz not null default now());
create index if not exists events_child on public.events (child_id, created_at);

-- the server decides when an entry arrived
create or replace function public.stamp() returns trigger language plpgsql as
$$ begin new.created_at := now(); return new; end $$;
drop trigger if exists stamp on public.events;
create trigger stamp before insert on public.events for each row execute function public.stamp();

-- a parent is a signed-up (not anonymous) account that owns the child
create or replace function public.is_adult() returns boolean language sql stable as
$$ select auth.uid() is not null and coalesce((auth.jwt()->>'is_anonymous')::boolean, false) = false $$;
create or replace function public.is_parent(cid uuid) returns boolean language sql stable security definer set search_path = public as
$$ select public.is_adult() and exists (select 1 from children where id = cid and parent_id = auth.uid()) $$;
create or replace function public.is_device(cid uuid) returns boolean language sql stable security definer set search_path = public as
$$ select exists (select 1 from devices where child_id = cid and user_id = auth.uid()) $$;

alter table public.children enable row level security;
alter table public.devices enable row level security;
alter table public.codes enable row level security;    -- no policies: only the functions below use it
alter table public.attempts enable row level security; -- same
alter table public.events enable row level security;

drop policy if exists children_parent on public.children;
create policy children_parent on public.children for all to authenticated
  using (public.is_adult() and parent_id = auth.uid()) with check (public.is_adult() and parent_id = auth.uid());
drop policy if exists children_device on public.children;
create policy children_device on public.children for select to authenticated using (public.is_device(id));
drop policy if exists devices_read on public.devices;
create policy devices_read on public.devices for select to authenticated
  using (user_id = auth.uid() or public.is_parent(child_id));
drop policy if exists devices_remove on public.devices;
create policy devices_remove on public.devices for delete to authenticated using (public.is_parent(child_id));
drop policy if exists events_read on public.events;
create policy events_read on public.events for select to authenticated
  using (public.is_parent(child_id) or public.is_device(child_id));
drop policy if exists events_parent on public.events;
create policy events_parent on public.events for insert to authenticated
  with check (role = 'parent' and public.is_parent(child_id));
-- a child's device may only tick and ask
drop policy if exists events_child on public.events;
create policy events_child on public.events for insert to authenticated
  with check (role = 'child' and public.is_device(child_id) and type in
    ('tick','claim','mood','goal','refl','hard','math','chess','calm','ask_reward','cancel_req','jar','ask_withdraw'));

create or replace function public.create_code(cid uuid) returns text language plpgsql security definer set search_path = public as $$
declare c text;
begin
  if not is_parent(cid) then raise exception 'Not your child'; end if;
  delete from codes where child_id = cid or expires_at < now();
  loop
    c := lpad(((('x' || substr(replace(gen_random_uuid()::text, '-', ''), 1, 8))::bit(32)::bigint) % 1000000)::text, 6, '0');
    begin
      insert into codes values (c, cid, now() + interval '10 minutes');
      return c;
    exception when unique_violation then null;
    end;
  end loop;
end $$;

-- returns the child id, or null for a wrong or old code (limited tries, so codes cannot be guessed)
create or replace function public.redeem_code(c text) returns uuid language plpgsql security definer set search_path = public as $$
declare cid uuid;
begin
  if auth.uid() is null then raise exception 'Sign in first'; end if;
  delete from attempts where at < now() - interval '10 minutes';
  if (select count(*) from attempts where user_id = auth.uid()) >= 5
     or (select count(*) from attempts) >= 100 then raise exception 'Too many tries. Wait 10 minutes.'; end if;
  delete from codes where code = c and expires_at > now() returning child_id into cid;
  if cid is null then insert into attempts (user_id) values (auth.uid()); return null; end if;
  insert into devices (user_id, child_id) values (auth.uid(), cid)
    on conflict (user_id) do update set child_id = excluded.child_id;
  return cid;
end $$;

grant usage on schema public to authenticated;
grant select, insert, update, delete on public.children to authenticated;
grant select, delete on public.devices to authenticated;
grant select, insert on public.events to authenticated;
revoke all on function public.create_code(uuid), public.redeem_code(text) from public, anon;
grant execute on function public.create_code(uuid), public.redeem_code(text) to authenticated;

do $$ begin
  if exists (select 1 from pg_publication where pubname = 'supabase_realtime')
     and not exists (select 1 from pg_publication_tables where pubname = 'supabase_realtime' and tablename = 'events')
  then alter publication supabase_realtime add table public.events; end if;
end $$;

-- a parent deletes the whole account: children, entries, codes, devices and the sign-in itself
create or replace function public.delete_account() returns void language plpgsql security definer set search_path = public as $$
begin
  if not is_adult() then raise exception 'Only a parent can do this'; end if;
  delete from auth.users u using public.devices d, public.children c
    where d.user_id = u.id and d.child_id = c.id and c.parent_id = auth.uid() and u.id <> auth.uid() and u.is_anonymous;
  delete from auth.users where id = auth.uid();
end $$;
revoke all on function public.delete_account() from public, anon;
grant execute on function public.delete_account() to authenticated;
