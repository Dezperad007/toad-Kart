-- t81u: Multi-Toad host handover + member-count truth.
-- * rooms.n is never allowed to exceed the real number of membership rows (host presence count may only lower it).
-- * leave_room recomputes n from room_members (was: decrement a possibly overwritten counter -> room deleted under live players)
--   and no longer silently re-assigns host_id; the client-side deterministic new host calls claim_host instead.
-- * claim_host: a member may take over a room whose host left (membership row gone) or whose heartbeat is stale (>12s).

create or replace function private.set_room_open(p_code text, p_open boolean, p_n integer default null, p_track text default null, p_visibility text default null, p_host_name text default null)
 returns void language plpgsql security definer set search_path to ''
as $function$
declare uid uuid := auth.uid(); c text := upper(trim(p_code)); vis text; real_n int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  vis := lower(nullif(trim(p_visibility),''));
  if vis is not null and vis not in ('private','public') then raise exception 'invalid visibility'; end if;
  select count(*) into real_n from public.room_members where room_code = c;
  update public.rooms set
    open = coalesce(p_open, open),
    n = greatest(1, least(real_n, coalesce(p_n, real_n))),
    track = coalesce(p_track, track),
    visibility = coalesce(vis, visibility),
    host_name = case when p_host_name is null then host_name else private.sanitize_name(p_host_name) end,
    updated_at = now()
  where public.rooms.code = c and host_id = uid;
  if p_open is false then
    update public.join_requests set status = 'expired', responded_at = now()
      where room_code = c and status = 'pending';
  end if;
end; $function$;

create or replace function private.set_room_open(p_code text, p_open boolean, p_n integer default null, p_track text default null)
 returns void language plpgsql security definer set search_path to ''
as $function$
begin
  perform private.set_room_open(p_code, p_open, p_n, p_track, null::text, null::text);
end; $function$;

create or replace function private.leave_room(p_code text)
 returns void language plpgsql security definer set search_path to ''
as $function$
declare uid uuid := auth.uid(); c text := upper(trim(p_code)); left_n int; was_host boolean;
begin
  if uid is null then return; end if;
  select (host_id = uid) into was_host from public.rooms where code = c;
  delete from public.room_members where room_code = c and user_id = uid;
  select count(*) into left_n from public.room_members where room_code = c;
  if left_n = 0 then
    delete from public.rooms where public.rooms.code = c;
    return;
  end if;
  update public.rooms set n = left_n where public.rooms.code = c;
  if was_host then
    -- host_id stays on the departed user until a remaining member claims it (private.claim_host).
    update public.join_requests set status = 'expired', responded_at = now()
      where room_code = c and status = 'pending';
    update public.rooms set updated_at = now() - interval '1 minute' where public.rooms.code = c;
  end if;
end; $function$;

create or replace function private.claim_host(p_code text)
 returns boolean language plpgsql security definer set search_path to ''
as $function$
declare uid uuid := auth.uid(); c text := upper(trim(p_code)); r public.rooms%rowtype;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  select * into r from public.rooms where code = c for update;
  if not found then return false; end if;
  if not exists (select 1 from public.room_members m where m.room_code = c and m.user_id = uid) then
    raise exception 'not a member';
  end if;
  if r.host_id = uid then
    update public.rooms set updated_at = now() where code = c;
    return true;
  end if;
  if exists (select 1 from public.room_members m where m.room_code = c and m.user_id = r.host_id)
     and r.updated_at > now() - interval '12 seconds' then
    return false;
  end if;
  update public.rooms set host_id = uid, updated_at = now() where code = c;
  return true;
end; $function$;

create or replace function public.tk_claim_host(p_code text)
 returns boolean language sql set search_path to 'public', 'private'
as $function$ select private.claim_host(p_code); $function$;

revoke all on function public.tk_claim_host(text) from public, anon;
grant execute on function public.tk_claim_host(text) to authenticated;

-- repair any counter drift that already exists
update public.rooms r set n = greatest(1, (select count(*) from public.room_members m where m.room_code = r.code))
  where n <> (select count(*) from public.room_members m where m.room_code = r.code);
