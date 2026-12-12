-- t182u (chunk AN): Lore Lands #12 Sunfield (Patience · Wayfinder Compass) and #13 Waystones (Taboshi · Wayfinder Compass) ship.
-- #12 opens from #10 OR #11 (both behind hub #9): solving #12 credits 0..3, 7, 9 and 12 (never #10/#11). #13 opens only from #12: it credits 0..3, 7, 9, 12 and 13.
-- Additive: the deed range check is WIDENED to 0..285 (the full Lore Land Deed collection) so later chunks need no further table change — a wider check
-- is added first, then the old 0..12 one is dropped (no rows touched, no data deleted). Same security model as 0015-0021.
alter table public.tk_lore_progress add constraint tk_lore_progress_deed_range check (deed between 0 and 285);
alter table public.tk_lore_progress drop constraint if exists tk_lore_progress_deed_check;
create or replace function public.tk_lore_solve(p_deed int, p_with int default 1, p_assisted boolean default false, p_witnessed boolean default false)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  w timestamptz; c int; d int;
  res jsonb;
begin
  if uid is null then raise exception 'sign in required' using errcode = '28000'; end if;
  if p_deed is null or p_deed < 0 or p_deed > 13 then raise exception 'unknown deed' using errcode = '22023'; end if; -- release ships deeds 0..13
  insert into public.tk_lore_rl(user_id, window_start, n) values (uid, now(), 1)
    on conflict (user_id) do update
      set window_start = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then now() else public.tk_lore_rl.window_start end,
          n = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then 1 else public.tk_lore_rl.n + 1 end
    returning window_start, n into w, c;
  if c > 6 then raise exception 'slow down' using errcode = '54000'; end if;
  for d in 0..13 loop
    if not ((d <= 3 and d <= p_deed) or d = p_deed or (p_deed in (6, 8, 9, 10, 11, 12, 13) and d = 7) or (p_deed in (10, 11, 12, 13) and d = 9) or (p_deed = 13 and d = 12)) then continue; end if; -- 0..3 trunk; #4/#5 branch; #6/#8/#9..#13 imply #7; #10..#13 imply #9; #13 implies #12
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
