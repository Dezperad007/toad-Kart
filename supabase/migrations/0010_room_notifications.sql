-- t91u: opt-in "Multi-Toad room open" notifications (Web Push + Farcaster mini app).
-- Every table is service-role only: RLS on, no policies, no grants to anon/authenticated.
-- The tk-notify Edge Function (service role, server side) is the only reader/writer.
create table if not exists public.tk_push_subs (
  id uuid primary key default gen_random_uuid(),
  endpoint text not null unique check (length(endpoint) between 20 and 1000),
  p256dh text not null check (length(p256dh) < 200),
  auth text not null check (length(auth) < 100),
  user_id uuid references auth.users(id) on delete cascade,
  ua text,
  fails int not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists tk_push_subs_user on public.tk_push_subs(user_id);

create table if not exists public.tk_fc_notify (
  fid bigint primary key,
  url text not null,
  token text not null,
  enabled boolean not null default true,
  app_key text,
  updated_at timestamptz not null default now()
);

create table if not exists public.tk_notify_log (
  id bigserial primary key,
  recipient text not null,          -- 'wp:<sub id>' | 'fc:<fid>'
  room_code text,
  host_id uuid,
  ok boolean not null default true,
  sent_at timestamptz not null default now()
);
create index if not exists tk_notify_log_rcpt on public.tk_notify_log(recipient, sent_at desc);

create table if not exists public.tk_room_alerts (
  id bigserial primary key,
  host_id uuid not null,
  room_code text not null,
  list_id uuid,
  n_push int not null default 0,
  n_fc int not null default 0,
  sent_at timestamptz not null default now()
);
create index if not exists tk_room_alerts_host on public.tk_room_alerts(host_id, sent_at desc);
create index if not exists tk_room_alerts_room on public.tk_room_alerts(room_code, sent_at desc);

-- test plumbing (empty in normal operation): extra ed25519 keys accepted as Farcaster app keys, a sink for test deliveries, and flags
create table if not exists public.tk_fc_test_keys (key text primary key, fid bigint not null, created_at timestamptz not null default now());
create table if not exists public.tk_notify_sink (id bigserial primary key, at timestamptz not null default now(), body jsonb);
create table if not exists public.tk_notify_cfg (k text primary key, v text not null);

do $$ declare t text; begin
  foreach t in array array['tk_push_subs','tk_fc_notify','tk_notify_log','tk_room_alerts','tk_fc_test_keys','tk_notify_sink','tk_notify_cfg'] loop
    execute format('alter table public.%I enable row level security', t);
    execute format('revoke all on public.%I from anon, authenticated', t);
    execute format('grant all on public.%I to service_role', t);
  end loop;
end $$;
grant usage, select on all sequences in schema public to service_role;

-- VAPID keys live in Supabase Vault. Generated server-side by the Edge Function on first use; the private key never leaves the server.
create or replace function public.tk_srv_secret(p_name text) returns text
language sql security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = p_name and p_name in ('tk_vapid_public','tk_vapid_private') limit 1 $$;
create or replace function public.tk_srv_secret_init(p_name text, p_value text) returns boolean
language plpgsql security definer set search_path = '' as $$
begin
  if p_name not in ('tk_vapid_public','tk_vapid_private') then raise exception 'bad name'; end if;
  if exists (select 1 from vault.secrets where name = p_name) then return false; end if;
  perform vault.create_secret(p_value, p_name, 'Toad Kart web push VAPID key');
  return true;
end $$;
revoke all on function public.tk_srv_secret(text) from public, anon, authenticated;
revoke all on function public.tk_srv_secret_init(text, text) from public, anon, authenticated;
grant execute on function public.tk_srv_secret(text) to service_role;
grant execute on function public.tk_srv_secret_init(text, text) to service_role;
