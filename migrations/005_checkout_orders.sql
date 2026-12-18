create table if not exists checkout_orders (
  session_id text primary key,
  payment_intent_id text unique,
  status text not null check (status in ('authorized', 'captured', 'canceled')),
  authorized_at timestamptz not null default now(),
  captured_at timestamptz,
  canceled_at timestamptz,
  buyer_email text,
  buyer_name text,
  buyer_phone text,
  shipping_text text,
  amount_pence integer,
  currency text not null default 'gbp',
  lines_json text not null,
  emails_sent_at timestamptz,
  buyer_charged_email_at timestamptz
);

create index if not exists checkout_orders_status_authorized_at_idx
  on checkout_orders (status, authorized_at);
