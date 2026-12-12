-- t191u (chunk AW): Lore Lands #38 The Pond (Kiribako), #39 Sporegrove (Lore Map), #40 Mossmere (Ancient Rune) ship.
-- #38 opens from #36 or #37 (two parents: credits neither, like #25/#35) and credits #35 + #35's chain; #39 and #40 open from #38 (credit #38 + #38's chain).
-- Additive only: the table check is already 0..285 (0022); this only replaces the RPC (create or replace). No rows touched.
create or replace function public.tk_lore_solve(p_deed int, p_with int default 1, p_assisted boolean default false, p_witnessed boolean default false)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  w timestamptz; c int; d int;
  res jsonb;
begin
  if uid is null then raise exception 'sign in required' using errcode = '28000'; end if;
  if p_deed is null or p_deed < 0 or p_deed > 40 then raise exception 'unknown deed' using errcode = '22023'; end if; -- release ships deeds 0..40
  insert into public.tk_lore_rl(user_id, window_start, n) values (uid, now(), 1)
    on conflict (user_id) do update
      set window_start = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then now() else public.tk_lore_rl.window_start end,
          n = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then 1 else public.tk_lore_rl.n + 1 end
    returning window_start, n into w, c;
  if c > 6 then raise exception 'slow down' using errcode = '54000'; end if;
  for d in 0..40 loop
    if not ((d <= 3 and d <= p_deed) or d = p_deed or (p_deed between 6 and 31 and p_deed not in (7) and d = 7) or (p_deed between 10 and 31 and d = 9) or (p_deed between 13 and 31 and d = 12) or (p_deed between 14 and 31 and d = 13) or (p_deed between 17 and 31 and d = 16) or (p_deed between 18 and 31 and d = 17) or (p_deed in (21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31) and d = 20) or (p_deed in (22, 23, 24, 25, 26, 27, 28, 29, 30, 31) and d = 21) or (p_deed in (23, 24, 25, 26, 27, 28, 29, 30, 31) and d = 22) or (p_deed in (26, 27, 28, 29, 30, 31) and d = 25) or (p_deed in (27, 28, 29, 30, 31) and d = 26) or (p_deed in (29, 30) and d = 28) or (p_deed = 30 and d = 29) or (p_deed = 31 and d = 27) or (p_deed between 32 and 34 and d in (0, 1, 2, 3, 7, 9, 12, 13, 16, 17, 20, 21, 22, 25, 26, 27, 31)) or (p_deed in (33, 34) and d = 32) or (p_deed between 35 and 37 and d in (0, 1, 2, 3, 7, 9, 12, 13, 16, 17, 20, 21, 22, 25, 26, 27, 31, 32)) or (p_deed in (36, 37) and d = 35) or (p_deed between 38 and 40 and d in (0, 1, 2, 3, 7, 9, 12, 13, 16, 17, 20, 21, 22, 25, 26, 27, 31, 32, 35)) or (p_deed in (39, 40) and d = 38)) then continue; end if; -- t191u AT: #29/#30 imply #28, #30 implies #29, #31 implies #27 (all imply #26/#25). -- t191u AS: #26..#28 imply #25; #27/#28 imply #26. -- t191u: #23..#25 imply #22 (and its chain); #25 never credits #23/#24 -- 0..3 trunk; #4/#5 branch; #6, #8..#22 imply #7; #10..#22 imply #9; #13..#22 imply #12; #14..#22 imply #13; #17..#22 imply #16; #18..#22 imply #17; #21/#22 imply #20; #22 implies #21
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
