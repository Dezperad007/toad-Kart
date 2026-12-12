-- t105u: Farcaster rate-limit retry bookkeeping, delivery health, retention cleanup, hardening.

-- 1) delivery diagnostics (no tokens ever stored)
alter table public.tk_notify_log add column if not exists status text, add column if not exists http integer, add column if not exists detail text;
alter table public.tk_fc_notify add column if not exists fails integer not null default 0, add column if not exists last_status text, add column if not exists last_ok_at timestamptz;

-- 2) server-only health table (RLS on, no policies, service_role only)
create table if not exists public.tk_health (
  kind text not null, target text not null, fails integer not null default 0, note text,
  flagged_at timestamptz not null default now(), updated_at timestamptz not null default now(),
  primary key (kind, target));
alter table public.tk_health enable row level security;
revoke all on public.tk_health from anon, authenticated;
grant all on public.tk_health to service_role;

-- 3) hardening
create index if not exists rooms_host_id_idx on public.rooms (host_id);
drop policy if exists "host read room join requests" on public.join_requests;
drop policy if exists "requester read own join requests" on public.join_requests;
create policy "read own or hosted join requests" on public.join_requests for select to authenticated
  using (requester_id = (select auth.uid()) or exists (select 1 from public.rooms r where r.code = join_requests.room_code and r.host_id = (select auth.uid())));

-- 4) retention cleanup (p_dry = true only counts)
create or replace function public.tk_cleanup(p_dry boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare c_croaks int; c_log int; c_tg int; c_rooms int; cutoff timestamptz := now() - interval '30 days';
begin
  select count(*) into c_croaks from public.tk_croaks where sent_at < cutoff;
  select count(*) into c_log from public.tk_notify_log where sent_at < cutoff;
  select count(*) into c_tg from public.tk_tg_posts where sent_at < cutoff;
  select count(*) into c_rooms from public.rooms where expires_at < now() - interval '1 day';
  if not p_dry then
    delete from public.tk_croaks where sent_at < cutoff;
    delete from public.tk_notify_log where sent_at < cutoff;
    delete from public.tk_tg_posts where sent_at < cutoff;
    delete from public.rooms where expires_at < now() - interval '1 day';   -- members + join requests cascade
  end if;
  return jsonb_build_object('dry', p_dry, 'croaks', c_croaks, 'notify_log', c_log, 'tg_posts', c_tg, 'rooms', c_rooms);
end $$;

-- 5) daily delivery health scan: flag repeated failures, auto-disable clearly dead Farcaster tokens
create or replace function public.tk_health_scan(p_dry boolean default false) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare n_push int; n_fc int; n_off int; n_clear int;
begin
  select count(*) into n_push from public.tk_push_subs where fails >= 3;
  select count(*) into n_fc from public.tk_fc_notify where enabled and fails >= 3;
  select count(*) into n_off from public.tk_fc_notify where enabled and fails >= 5;
  if not p_dry then
    insert into public.tk_health(kind, target, fails, note, flagged_at, updated_at)
      select 'push', id::text, fails, 'push sub failing', now(), now() from public.tk_push_subs where fails >= 3
      on conflict (kind, target) do update set fails = excluded.fails, updated_at = now();
    insert into public.tk_health(kind, target, fails, note, flagged_at, updated_at)
      select 'farcaster', fid::text, fails, coalesce(last_status, 'farcaster token failing'), now(), now() from public.tk_fc_notify where enabled and fails >= 3
      on conflict (kind, target) do update set fails = excluded.fails, note = excluded.note, updated_at = now();
    update public.tk_fc_notify set enabled = false, last_status = 'auto-disabled: ' || fails || ' straight failures', updated_at = now() where enabled and fails >= 5;
    delete from public.tk_push_subs where fails >= 8;
    delete from public.tk_health h where (h.kind = 'push' and not exists (select 1 from public.tk_push_subs s where s.id::text = h.target and s.fails >= 3))
      or (h.kind = 'farcaster' and not exists (select 1 from public.tk_fc_notify f where f.fid::text = h.target and f.enabled and f.fails >= 3) and h.updated_at < now() - interval '2 days');
  end if;
  return jsonb_build_object('dry', p_dry, 'push_flagged', n_push, 'fc_flagged', n_fc, 'fc_auto_disabled', n_off);
end $$;

revoke all on function public.tk_cleanup(boolean) from public, anon, authenticated;
revoke all on function public.tk_health_scan(boolean) from public, anon, authenticated;
grant execute on function public.tk_cleanup(boolean) to service_role;
grant execute on function public.tk_health_scan(boolean) to service_role;

-- 6) schedules (pg_cron, UTC): 02:30 and 02:45 US Eastern during standard time
create extension if not exists pg_cron;
select cron.unschedule(jobid) from cron.job where jobname in ('tk-cleanup-daily', 'tk-health-daily');
select cron.schedule('tk-cleanup-daily', '30 7 * * *', $$select public.tk_cleanup(false)$$);
select cron.schedule('tk-health-daily', '45 7 * * *', $$select public.tk_health_scan(false)$$);
