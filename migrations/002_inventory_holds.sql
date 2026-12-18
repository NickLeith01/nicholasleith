create table if not exists inventory_holds (
  session_id text not null,
  kind text not null check (kind in ('original', 'print')),
  product_slug text not null,
  quantity integer not null check (quantity > 0),
  expires_at timestamptz not null,
  primary key (session_id, kind, product_slug)
);

create index if not exists inventory_holds_expiry_idx
  on inventory_holds (expires_at);

create index if not exists inventory_holds_product_idx
  on inventory_holds (kind, product_slug);
