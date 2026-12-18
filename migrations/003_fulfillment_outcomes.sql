alter table processed_checkout_sessions
  add column if not exists outcome text not null default 'applied';

alter table processed_checkout_sessions
  add column if not exists error_message text;

create table if not exists rate_limit_buckets (
  bucket_key text primary key,
  hit_count integer not null default 0,
  reset_at timestamptz not null
);
