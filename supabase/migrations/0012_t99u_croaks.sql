-- t99u: Croak Signal broadcasts (service-role only, like the other tk_notify tables)
create table if not exists public.tk_croaks (
  id bigserial primary key,
  sender_id uuid not null,
  room_code text,
  kind text not null default 'open',
  n_push int not null default 0,
  n_fc int not null default 0,
  sent_at timestamptz not null default now()
);
create index if not exists tk_croaks_sender on public.tk_croaks(sender_id, sent_at desc);
alter table public.tk_croaks enable row level security;
revoke all on public.tk_croaks from anon, authenticated;
grant all on public.tk_croaks to service_role;
grant usage, select on sequence public.tk_croaks_id_seq to service_role;
