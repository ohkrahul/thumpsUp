-- One Neon database for both Thums Up sites (main pitch and mural link). Apply with: node scripts/db-setup.mjs

-- Email login codes: only a keyed hash of the code is stored; 10 minutes to use it, 5 tries.
create table if not exists login_codes (
  id bigint generated always as identity primary key,
  email text not null,
  code_hash text not null,
  ip text,
  created_at timestamptz not null default now(),
  expires_at timestamptz not null,
  attempts int not null default 0,
  used_at timestamptz
);
create index if not exists login_codes_email on login_codes (email, created_at desc);
create index if not exists login_codes_ip on login_codes (ip, created_at desc);

create table if not exists viewers (
  email text primary key,
  first_seen timestamptz not null default now(),
  last_login timestamptz not null default now(),
  logins int not null default 1
);

-- What each viewer did. type: session (one per page load, with device and city), enter (arrived on a slide;
-- meta: i, n, label), time (active ms on a slide), zoom (ms with an image enlarged; meta: src),
-- capture (a screenshot shortcut, print, save, copy or image menu; meta: kind).
create table if not exists events (
  id bigint generated always as identity primary key,
  at timestamptz not null default now(),
  site text not null,
  email text not null,
  session_id uuid not null,
  type text not null check (type in ('session', 'enter', 'time', 'zoom', 'capture')),
  slide_id text,
  ms int,
  meta jsonb
);
create index if not exists events_email on events (email, site, at);
