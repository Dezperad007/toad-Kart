-- t100u: Telegram croak relay. Bot token + chat id live in Vault (server-only; never in client or logs).
create or replace function public.tk_srv_secret(p_name text) returns text
language sql security definer set search_path = '' as $$
  select decrypted_secret from vault.decrypted_secrets where name = p_name
    and p_name in ('tk_vapid_public','tk_vapid_private','tk_tg_bot_token','tk_tg_chat_id') limit 1 $$;
revoke all on function public.tk_srv_secret(text) from public, anon, authenticated;
grant execute on function public.tk_srv_secret(text) to service_role;

-- channel-level log + safety cap (max posts/hour) for the Telegram relay
create table if not exists public.tk_tg_posts (
  id bigserial primary key,
  croak_id bigint,
  ok boolean not null default false,
  dry boolean not null default false,
  msg_id bigint,
  err text,
  sent_at timestamptz not null default now()
);
create index if not exists tk_tg_posts_sent on public.tk_tg_posts (sent_at desc);
alter table public.tk_tg_posts enable row level security;
revoke all on public.tk_tg_posts from anon, authenticated;
grant all on public.tk_tg_posts to service_role;
grant usage, select on sequence public.tk_tg_posts_id_seq to service_role;
