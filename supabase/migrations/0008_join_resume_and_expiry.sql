-- Longer public join-request window + resume an accepted invite after a missed poll / failed channel join.

create or replace function private.request_join(p_list_id uuid, p_name text)
 returns uuid
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare
  uid uuid := auth.uid();
  r public.rooms%rowtype;
  rid uuid;
  pending_room int;
  recent int;
  nm text := private.sanitize_name(p_name);
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_list_id is null then raise exception 'invalid group'; end if;
  perform private.expire_stale_join_requests();

  select * into r from public.rooms where list_id = p_list_id for update;
  if not found then raise exception 'group not found'; end if;
  if r.visibility <> 'public' then raise exception 'group is private'; end if;
  if not r.open then raise exception 'group already racing'; end if;
  if r.n >= 8 then raise exception 'group is full'; end if;
  if r.expires_at < now() then raise exception 'group expired'; end if;
  if r.host_id = uid then raise exception 'already host'; end if;
  if exists (select 1 from public.room_members m where m.room_code = r.code and m.user_id = uid) then
    raise exception 'already in group';
  end if;

  if exists (
    select 1 from public.join_requests j
    where j.requester_id = uid and j.status = 'pending' and j.expires_at > now()
  ) then raise exception 'already have a pending request'; end if;

  select count(*) into pending_room from public.join_requests
    where room_code = r.code and status = 'pending' and expires_at > now();
  if pending_room >= 5 then raise exception 'too many pending requests'; end if;

  select count(*) into recent from public.join_requests
    where requester_id = uid and created_at > now() - interval '10 minutes';
  if recent >= 8 then raise exception 'request rate limit'; end if;

  if exists (
    select 1 from public.join_requests j
    where j.room_code = r.code and j.requester_id = uid
      and j.status = 'declined' and j.responded_at > now() - interval '30 seconds'
  ) then raise exception 'request recently declined'; end if;

  insert into public.join_requests(room_code, list_id, requester_id, requester_name, status, expires_at)
  values (r.code, r.list_id, uid, nm, 'pending', now() + interval '4 minutes')
  returning id into rid;
  return rid;
end; $function$;

create or replace function private.my_join_resume()
 returns table(id uuid, status text, room_code text, message text)
 language plpgsql
 security definer
 set search_path to ''
as $function$
declare uid uuid := auth.uid();
begin
  if uid is null then raise exception 'not authenticated'; end if;
  perform private.expire_stale_join_requests();
  return query
  select j.id, j.status,
    case when j.status = 'accepted' then j.room_code else null end,
    case
      when j.status = 'accepted' then 'Accepted — joining garage'::text
      when j.status = 'pending' then 'Waiting for host…'::text
      else coalesce(j.status, 'missing')::text
    end
  from public.join_requests j
  where j.requester_id = uid
    and (
      (j.status = 'pending' and j.expires_at > now())
      or (j.status = 'accepted' and coalesce(j.responded_at, j.created_at) > now() - interval '15 minutes')
    )
  order by coalesce(j.responded_at, j.created_at) desc
  limit 1;
end; $function$;

create or replace function public.tk_my_join_resume()
 returns table(id uuid, status text, room_code text, message text)
 language sql
 set search_path to 'public', 'private'
as $function$
  select * from private.my_join_resume();
$function$;

revoke all on function public.tk_my_join_resume() from public;
grant execute on function public.tk_my_join_resume() to authenticated;
