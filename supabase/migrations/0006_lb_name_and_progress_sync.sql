-- t72u: do not clobber a real racer name with a generic fallback on submit;
-- prefer an existing custom profile / best_times name; backfill resolvable rows.
-- Progress table already exists (owner-only RLS, permanent accounts). No signature change
-- to public tk_* wrappers.

create or replace function private.is_generic_display_name(p text)
returns boolean
language sql
immutable
set search_path to ''
as $function$
  select lower(coalesce(nullif(btrim(p), ''), 'toad')) in (
    'toad','racer','player','guest','user','anonymous','anon'
  );
$function$;

create or replace function private.rename_own_best_times(p_display_name text)
returns integer
language plpgsql
security definer
set search_path to ''
as $function$
declare
  uid uuid := auth.uid();
  nm text := private.sanitize_name(p_display_name);
  n int := 0;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  -- Never wipe a custom name with a generic fallback (empty, "toad", "Racer", …).
  if private.is_generic_display_name(nm) then
    return 0;
  end if;
  insert into public.profiles(id, display_name)
    values (uid, nm)
    on conflict (id) do update set display_name = excluded.display_name;
  update public.best_times set display_name = nm where user_id = uid and display_name is distinct from nm;
  get diagnostics n = row_count;
  return n;
end;
$function$;

create or replace function private.submit_track_time(p_track text, p_ms integer, p_racer text default null::text, p_display_name text default null::text)
returns jsonb
language plpgsql
security definer
set search_path to ''
as $function$
declare
  uid uuid := auth.uid();
  v_ms int := p_ms;
  submitted text := private.sanitize_name(p_display_name);
  existing_profile text;
  existing_time text;
  nm text;
  rc text := left(coalesce(nullif(btrim(p_racer),''),'og'), 16);
  prev int;
  improved boolean := false;
  recent int;
begin
  if uid is null then raise exception 'not authenticated'; end if;
  if p_track is null or p_track not in ('pond','temple','dawn','loreland','kiribako','forge','storm','nebula') then
    raise exception 'invalid track';
  end if;
  if v_ms is null or v_ms < 25000 or v_ms > 1800000 then raise exception 'implausible time'; end if;
  select count(*) into recent from public.best_times
    where user_id = uid and updated_at > now() - interval '30 seconds';
  if recent >= 3 then raise exception 'submit rate limit'; end if;

  select p.display_name into existing_profile from public.profiles p where p.id = uid;
  select t.display_name into existing_time
    from public.best_times t
    where t.user_id = uid and not private.is_generic_display_name(t.display_name)
    order by t.updated_at desc nulls last
    limit 1;

  if private.is_generic_display_name(submitted) then
    if not private.is_generic_display_name(existing_profile) then
      nm := private.sanitize_name(existing_profile);
    elsif existing_time is not null then
      nm := private.sanitize_name(existing_time);
    else
      nm := submitted;
    end if;
  else
    nm := submitted;
  end if;

  insert into public.profiles(id, display_name)
    values (uid, nm)
    on conflict (id) do update
      set display_name = excluded.display_name
      where private.is_generic_display_name(profiles.display_name)
         or not private.is_generic_display_name(excluded.display_name);

  select t.ms into prev from public.best_times t where t.user_id = uid and t.track = p_track;
  if prev is null then
    insert into public.best_times(user_id, track, ms, racer, display_name, updated_at)
    values (uid, p_track, v_ms, rc, nm, now());
    improved := true;
  elsif v_ms < prev then
    update public.best_times as bt
      set ms = v_ms,
          racer = rc,
          display_name = case
            when private.is_generic_display_name(nm) and not private.is_generic_display_name(bt.display_name)
            then bt.display_name else nm end,
          updated_at = now()
      where bt.user_id = uid and bt.track = p_track;
    improved := true;
  else
    -- Same or slower: still rename own rows when the submitted (or resolved) name is custom.
    update public.best_times as bt
      set display_name = case
            when private.is_generic_display_name(nm) and not private.is_generic_display_name(bt.display_name)
            then bt.display_name else nm end,
          racer = coalesce(rc, bt.racer),
          updated_at = bt.updated_at
      where bt.user_id = uid and bt.track = p_track;
  end if;
  return jsonb_build_object('improved', improved, 'best', least(coalesce(prev, v_ms), v_ms), 'name', nm);
end;
$function$;

create or replace function private.track_leaderboard(p_track text, p_limit integer default 7)
returns table(rank integer, ms integer, racer text, display_name text, is_you boolean)
language plpgsql
security definer
set search_path to ''
as $function$
declare uid uuid := auth.uid(); lim int := greatest(1, least(coalesce(p_limit,7), 20));
begin
  if p_track is null or p_track not in ('pond','temple','dawn','loreland','kiribako','forge','storm','nebula') then
    raise exception 'invalid track';
  end if;
  return query
  select (row_number() over (order by t.ms asc, t.updated_at asc))::int as rank,
         t.ms, t.racer,
         coalesce(
           case when not private.is_generic_display_name(t.display_name) then t.display_name end,
           case when not private.is_generic_display_name(p.display_name) then p.display_name end,
           nullif(t.display_name,''),
           nullif(p.display_name,''),
           'toad'
         )::text,
         (uid is not null and t.user_id = uid) as is_you
  from public.best_times t
  left join public.profiles p on p.id = t.user_id
  where t.track = p_track
  order by t.ms asc, t.updated_at asc
  limit lim;
end;
$function$;

-- Existing generic best_times rows whose profile already has a real name.
update public.best_times t
set display_name = p.display_name
from public.profiles p
where t.user_id = p.id
  and private.is_generic_display_name(t.display_name)
  and not private.is_generic_display_name(p.display_name);

-- Profile still generic but a best_times row already carries a custom name.
update public.profiles p
set display_name = s.display_name
from (
  select distinct on (t.user_id) t.user_id, t.display_name
  from public.best_times t
  where not private.is_generic_display_name(t.display_name)
  order by t.user_id, t.updated_at desc nulls last
) s
where p.id = s.user_id
  and private.is_generic_display_name(p.display_name);
