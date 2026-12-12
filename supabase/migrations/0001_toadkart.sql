-- Toad Kart backend: profiles/progress/best times + secured online rooms (Realtime private channels).
-- SECURITY: security-definer helpers live in private schema (not public). RLS everywhere. Cloud saves only for permanent users.

create schema if not exists private;
revoke all on schema private from public, anon, authenticated;
grant usage on schema private to postgres, service_role;

-- ---------- profiles / progress / times ----------
create table if not exists public.profiles (
  id uuid primary key references auth.users(id) on delete cascade,
  display_name text check (char_length(display_name) between 1 and 24),
  created_at timestamptz not null default now()
);
create table if not exists public.progress (
  user_id uuid primary key references auth.users(id) on delete cascade,
  data jsonb not null default '{}'::jsonb,
  updated_at timestamptz not null default now()
);
create table if not exists public.best_times (
  user_id uuid not null references auth.users(id) on delete cascade,
  track text not null check (track in ('pond','temple','dawn','loreland','kiribako','forge','storm','nebula')),
  ms integer not null check (ms between 20000 and 1800000),
  racer text,
  updated_at timestamptz not null default now(),
  primary key (user_id, track)
);
create index if not exists best_times_track_ms on public.best_times(track, ms);

alter table public.profiles enable row level security;
alter table public.progress enable row level security;
alter table public.best_times enable row level security;

-- permanent (non-anonymous) users only for cloud progress/times
create or replace function private.is_permanent() returns boolean
language sql stable security definer set search_path = '' as $$
  select coalesce((auth.jwt()->>'is_anonymous')::boolean, false) is false and auth.uid() is not null;
$$;

drop policy if exists "profiles readable" on public.profiles;
drop policy if exists "own profile insert" on public.profiles;
drop policy if exists "own profile update" on public.profiles;
drop policy if exists "own progress select" on public.progress;
drop policy if exists "own progress insert" on public.progress;
drop policy if exists "own progress update" on public.progress;
drop policy if exists "times readable" on public.best_times;
drop policy if exists "own times insert" on public.best_times;
drop policy if exists "own times update" on public.best_times;

create policy "profiles readable" on public.profiles for select using (true);
create policy "own profile insert" on public.profiles for insert to authenticated with check ((select auth.uid()) = id and private.is_permanent());
create policy "own profile update" on public.profiles for update to authenticated using ((select auth.uid()) = id and private.is_permanent());
create policy "own progress select" on public.progress for select to authenticated using ((select auth.uid()) = user_id and private.is_permanent());
create policy "own progress insert" on public.progress for insert to authenticated with check ((select auth.uid()) = user_id and private.is_permanent());
create policy "own progress update" on public.progress for update to authenticated using ((select auth.uid()) = user_id and private.is_permanent());
create policy "times readable" on public.best_times for select using (true);
create policy "own times insert" on public.best_times for insert to authenticated with check ((select auth.uid()) = user_id and private.is_permanent());
create policy "own times update" on public.best_times for update to authenticated using ((select auth.uid()) = user_id and private.is_permanent());

-- auto-create a profile on signup (private security definer)
create or replace function private.handle_new_user() returns trigger
language plpgsql security definer set search_path = '' as $$
begin
  insert into public.profiles(id, display_name)
  values (new.id, left(split_part(coalesce(nullif(new.email,''),'toad'),'@',1),24))
  on conflict do nothing;
  return new;
end; $$;
drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created after insert on auth.users for each row execute function private.handle_new_user();

alter table public.best_times drop constraint if exists best_times_profile_fk;
alter table public.best_times add constraint best_times_profile_fk foreign key (user_id) references public.profiles(id) on delete cascade;

-- ---------- online rooms ----------
create table if not exists public.rooms (
  code text primary key check (code ~ '^[A-Z2-9]{5}$'),
  topic text not null unique,
  host_id uuid not null references auth.users(id) on delete cascade,
  open boolean not null default true,
  n int not null default 1 check (n between 0 and 8),
  track text check (track is null or track in ('pond','temple','dawn','loreland','kiribako','forge','storm','nebula')),
  created_at timestamptz not null default now(),
  expires_at timestamptz not null default (now() + interval '2 hours')
);
create table if not exists public.room_members (
  room_code text not null references public.rooms(code) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  joined_at timestamptz not null default now(),
  primary key (room_code, user_id)
);
create index if not exists rooms_open_n on public.rooms(open, n) where open;
create index if not exists room_members_user on public.room_members(user_id);

alter table public.rooms enable row level security;
alter table public.room_members enable row level security;

drop policy if exists "members read own rooms" on public.rooms;
drop policy if exists "host update room" on public.rooms;
drop policy if exists "members read own membership" on public.room_members;
create policy "members read own rooms" on public.rooms for select to authenticated
  using (exists (select 1 from public.room_members m where m.room_code = rooms.code and m.user_id = (select auth.uid())));
create policy "host update room" on public.rooms for update to authenticated
  using (host_id = (select auth.uid()));
create policy "members read own membership" on public.room_members for select to authenticated
  using (user_id = (select auth.uid()));

-- rate-limit: max 8 rooms created per user per hour
create or replace function private.new_room_code() returns text
language plpgsql security definer set search_path = '' as $$
declare alphabet text := 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'; c text; i int; j int;
begin
  for i in 1..24 loop
    c := '';
    for j in 1..5 loop c := c || substr(alphabet, 1 + floor(random()*length(alphabet))::int, 1); end loop;
    if not exists (select 1 from public.rooms r where r.code = c) then return c; end if;
  end loop;
  raise exception 'could not allocate room code';
end; $$;

create or replace function private.create_room() returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c text; topic text;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if (select count(*) from public.rooms where host_id = uid and created_at > now() - interval '1 hour') >= 8 then
    raise exception 'room create rate limit';
  end if;
  delete from public.rooms where expires_at < now();
  c := private.new_room_code(); topic := 'tk-room-' || c;
  insert into public.rooms(code, topic, host_id, open, n) values (c, topic, uid, true, 1);
  insert into public.room_members(room_code, user_id) values (c, uid);
  return c;
end; $$;

create or replace function private.join_room(p_code text) returns text
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c text := upper(trim(p_code)); topic text; cur int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if c !~ '^[A-Z2-9]{5}$' then raise exception 'invalid code'; end if;
  select r.topic, r.n into topic, cur from public.rooms r where r.code = c and r.expires_at > now() for update;
  if topic is null then raise exception 'room not found'; end if;
  if exists (select 1 from public.room_members m where m.room_code = c and m.user_id = uid) then
    return topic;
  end if;
  if cur >= 8 then raise exception 'room full'; end if;
  insert into public.room_members(room_code, user_id) values (c, uid);
  update public.rooms set n = n + 1 where public.rooms.code = c;
  return topic;
end; $$;

create or replace function private.leave_room(p_code text) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c text := upper(trim(p_code)); left_n int;
begin
  if uid is null then return; end if;
  delete from public.room_members where room_code = c and user_id = uid;
  update public.rooms set n = greatest(0, n - 1) where public.rooms.code = c returning n into left_n;
  if left_n = 0 then delete from public.rooms where public.rooms.code = c; end if;
end; $$;

create or replace function private.set_room_open(p_code text, p_open boolean, p_n int default null, p_track text default null) returns void
language plpgsql security definer set search_path = '' as $$
declare uid uuid := auth.uid(); c text := upper(trim(p_code));
begin
  if uid is null then raise exception 'not authenticated'; end if;
  update public.rooms set
    open = coalesce(p_open, open),
    n = coalesce(p_n, n),
    track = coalesce(p_track, track)
  where public.rooms.code = c and host_id = uid;
end; $$;

create or replace function private.find_open_room() returns text
language plpgsql security definer set search_path = '' as $$
declare c text;
begin
  if auth.uid() is null then raise exception 'not authenticated'; end if;
  select code into c from public.rooms
    where open and n between 1 and 7 and expires_at > now()
    order by n desc, created_at asc limit 1;
  return c;
end; $$;

-- public RPC wrappers (execute only; no table grants for writes)
create or replace function public.tk_create_room() returns text language sql security invoker set search_path = public, private as $$ select private.create_room(); $$;
create or replace function public.tk_join_room(p_code text) returns text language sql security invoker set search_path = public, private as $$ select private.join_room(p_code); $$;
create or replace function public.tk_leave_room(p_code text) returns void language sql security invoker set search_path = public, private as $$ select private.leave_room(p_code); $$;
create or replace function public.tk_set_room_open(p_code text, p_open boolean, p_n int default null, p_track text default null) returns void
  language sql security invoker set search_path = public, private as $$ select private.set_room_open(p_code, p_open, p_n, p_track); $$;
create or replace function public.tk_find_open_room() returns text language sql security invoker set search_path = public, private as $$ select private.find_open_room(); $$;

revoke all on function public.tk_create_room() from public;
revoke all on function public.tk_join_room(text) from public;
revoke all on function public.tk_leave_room(text) from public;
revoke all on function public.tk_set_room_open(text, boolean, int, text) from public;
revoke all on function public.tk_find_open_room() from public;
grant execute on function public.tk_create_room() to authenticated;
grant execute on function public.tk_join_room(text) to authenticated;
grant execute on function public.tk_leave_room(text) to authenticated;
grant execute on function public.tk_set_room_open(text, boolean, int, text) to authenticated;
grant execute on function public.tk_find_open_room() to authenticated;

grant usage on schema private to authenticated;
grant execute on function private.create_room() to authenticated;
grant execute on function private.join_room(text) to authenticated;
grant execute on function private.leave_room(text) to authenticated;
grant execute on function private.set_room_open(text, boolean, int, text) to authenticated;
grant execute on function private.find_open_room() to authenticated;
grant execute on function private.is_permanent() to authenticated;


-- Realtime Authorization: private channels only for room members
-- (Do NOT alter realtime.messages ownership/RLS enable — already on.)
drop policy if exists "tk room members read" on realtime.messages;
drop policy if exists "tk room members write" on realtime.messages;
create policy "tk room members read" on realtime.messages
  for select to authenticated
  using (
    exists (
      select 1 from public.room_members m
      join public.rooms r on r.code = m.room_code
      where m.user_id = (select auth.uid())
        and r.topic = (select realtime.topic())
        and realtime.messages.extension in ('broadcast','presence')
    )
  );
create policy "tk room members write" on realtime.messages
  for insert to authenticated
  with check (
    exists (
      select 1 from public.room_members m
      join public.rooms r on r.code = m.room_code
      where m.user_id = (select auth.uid())
        and r.topic = (select realtime.topic())
        and realtime.messages.extension in ('broadcast','presence')
    )
  );

-- drop legacy public handle_new_user if present
drop function if exists public.handle_new_user() cascade;
