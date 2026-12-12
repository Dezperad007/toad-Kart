-- t113u: Lore Lands progress (deed 0 = Wayfinder's Gate, deed 1 = Lore Land #1 "The Pond Remembers"; later deeds 2.. reserved).
-- Per-user, monotonic (a solve is never un-solved, first solved_at is kept). Written ONLY through tk_lore_solve (security definer,
-- auth required, deed range checked, rate limited). Players can read their own rows. Not a leaderboard, so no anti-cheat beyond that.
create table if not exists public.tk_lore_progress (
  user_id uuid not null references auth.users(id) on delete cascade,
  deed smallint not null check (deed between 0 and 12),
  solved_at timestamptz not null default now(),
  with_n smallint not null default 1 check (with_n between 0 and 8),
  assisted boolean not null default false,
  witnessed boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (user_id, deed)
);
alter table public.tk_lore_progress enable row level security;
drop policy if exists tk_lore_progress_select_own on public.tk_lore_progress;
create policy tk_lore_progress_select_own on public.tk_lore_progress for select to authenticated using (user_id = (select auth.uid()));
revoke all on public.tk_lore_progress from anon, authenticated;
grant select on public.tk_lore_progress to authenticated;
grant all on public.tk_lore_progress to service_role;

-- tiny fixed-window rate limiter (not readable/writable by clients)
create table if not exists public.tk_lore_rl (
  user_id uuid primary key references auth.users(id) on delete cascade,
  window_start timestamptz not null default now(),
  n int not null default 0
);
alter table public.tk_lore_rl enable row level security;
revoke all on public.tk_lore_rl from anon, authenticated;
grant all on public.tk_lore_rl to service_role;

create or replace function public.tk_lore_solve(p_deed int, p_with int default 1, p_assisted boolean default false, p_witnessed boolean default false)
returns jsonb language plpgsql security definer set search_path = public, pg_temp as $$
declare
  uid uuid := auth.uid();
  w timestamptz; c int; d int;
  res jsonb;
begin
  if uid is null then raise exception 'sign in required' using errcode = '28000'; end if;
  if p_deed is null or p_deed < 0 or p_deed > 1 then raise exception 'unknown deed' using errcode = '22023'; end if; -- release 1 ships deeds 0 and 1
  -- rate limit: 6 calls per 10 s per user
  insert into public.tk_lore_rl(user_id, window_start, n) values (uid, now(), 1)
    on conflict (user_id) do update
      set window_start = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then now() else public.tk_lore_rl.window_start end,
          n = case when public.tk_lore_rl.window_start < now() - interval '10 seconds' then 1 else public.tk_lore_rl.n + 1 end
    returning window_start, n into w, c;
  if c > 6 then raise exception 'slow down' using errcode = '54000'; end if;
  -- the deed and every deed below it (a witnessed #1 implies the gate was open)
  for d in 0..p_deed loop
    insert into public.tk_lore_progress(user_id, deed, with_n, assisted, witnessed)
      values (uid, d, greatest(0, least(8, coalesce(p_with, 1))), coalesce(p_assisted, false), coalesce(p_witnessed, false) or d < p_deed)
    on conflict (user_id, deed) do update
      set assisted = public.tk_lore_progress.assisted and coalesce(p_assisted, false), -- stays "assisted" only if every solve was assisted
          witnessed = public.tk_lore_progress.witnessed and (coalesce(p_witnessed, false) or d < p_deed),
          with_n = greatest(public.tk_lore_progress.with_n, greatest(0, least(8, coalesce(p_with, 1)))),
          updated_at = now();
  end loop;
  select coalesce(jsonb_agg(jsonb_build_object('deed', deed, 'assisted', assisted, 'witnessed', witnessed) order by deed), '[]'::jsonb)
    into res from public.tk_lore_progress where user_id = uid;
  return res;
end $$;
revoke all on function public.tk_lore_solve(int, int, boolean, boolean) from public, anon;
grant execute on function public.tk_lore_solve(int, int, boolean, boolean) to authenticated, service_role;
