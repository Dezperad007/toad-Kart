-- t98u: allow top 42 (cap 50) on track boards
CREATE OR REPLACE FUNCTION private.track_leaderboard(p_track text, p_limit integer DEFAULT 7)
 RETURNS TABLE(rank integer, ms integer, racer text, display_name text, is_you boolean)
 LANGUAGE plpgsql
 SECURITY DEFINER
 SET search_path TO ''
AS $function$
declare uid uuid := auth.uid(); lim int := greatest(1, least(coalesce(p_limit,7), 50));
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
