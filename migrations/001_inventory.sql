create table if not exists inventory_originals (
  slug text primary key,
  sold boolean not null default false,
  sold_at timestamptz,
  stripe_session_id text
);

create table if not exists inventory_prints (
  slug text primary key,
  sold_count integer not null default 0 check (sold_count >= 0),
  updated_at timestamptz not null default now()
);

create table if not exists processed_checkout_sessions (
  session_id text primary key,
  processed_at timestamptz not null default now()
);
