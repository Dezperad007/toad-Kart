-- t74u: store Farcaster identity on the player profile (set only by the fc-auth Edge Function via service role).
alter table public.profiles
  add column if not exists fid bigint,
  add column if not exists fc_username text,
  add column if not exists fc_pfp text;

create unique index if not exists profiles_fid_key
  on public.profiles (fid)
  where fid is not null;
