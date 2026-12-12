-- t182u (chunk AO): Lore Lands #14 Meadow (Lore Map), #15 Emberreach (Gate Key), #16 The Pond (Violet Dusk) ship.
-- #14 and #15 open from #13; #16 opens from #14 OR #15. Solving #14/#15/#16 credits 0..3, 7, 9, 12, 13 (never the sibling, and #16 never credits #14/#15).
-- Additive only: the table check was already widened to 0..285 in 0022, so this only replaces the RPC (create or replace). No rows touched.
create or replace function public.tk_lore_solve(p_deed int, p_with int default 1, p_assisted boolean default false, p_witnessed boolean default false)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  w timestamptz; c int; d int;
  res jsonb;
begin
  if uid is null then raise exception 'sign in required' using errcode = '28000'; end if;
  if p_deed is null or p_deed < 0 or p_deed > 16 then raise exception 'unknown deed' using errcode = '22023'; end if; -- release ships deeds 0..16
  insert into public.tk_lore_rl(user_id, window_start, n) values (uid, now(), 1)
    on conflict (user_id) do update
      set window_start = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then now() else public.tk_lore_rl.window_start end,
          n = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then 1 else public.tk_lore_rl.n + 1 end
    returning window_start, n into w, c;
  if c > 6 then raise exception 'slow down' using errcode = '54000'; end if;
  for d in 0..16 loop
    if not ((d <= 3 and d <= p_deed) or d = p_deed or (p_deed in (6, 8, 9, 10, 11, 12, 13, 14, 15, 16) and d = 7) or (p_deed in (10, 11, 12, 13, 14, 15, 16) and d = 9) or (p_deed in (13, 14, 15, 16) and d = 12) or (p_deed in (14, 15, 16) and d = 13)) then continue; end if; -- 0..3 trunk; #4/#5 branch; #6/#8/#9..#16 imply #7; #10..#16 imply #9; #13..#16 imply #12; #14..#16 imply #13
    insert into public.tk_lore_progress(user_id, deed, with_n, assisted, witnessed)
      values (uid, d, greatest(0, least(8, coalesce(p_with, 1))), coalesce(p_assisted, false), coalesce(p_witnessed, false) or d <> p_deed)
    on conflict (user_id, deed) do update
      set assisted = public.tk_lore_progress.assisted and coalesce(p_assisted, false),
          witnessed = public.tk_lore_progress.witnessed and (coalesce(p_witnessed, false) or d <> p_deed),
          with_n = greatest(public.tk_lore_progress.with_n, greatest(0, least(8, coalesce(p_with, 1)))),
          updated_at = now();
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('deed', deed, 'assisted', assisted, 'witnessed', witnessed) order by deed), '[]'::jsonb)
    into res from public.tk_lore_progress where user_id = uid;
  return res;
end $$;
revoke all on function public.tk_lore_solve(int, int, boolean, boolean) from public, anon;
grant execute on function public.tk_lore_solve(int, int, boolean, boolean) to authenticated, service_role;
