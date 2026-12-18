-- Restock after the Dec 18 live checkout test refund.
update inventory_originals
set sold = false,
    sold_at = null,
    stripe_session_id = null
where slug = 'pangbourne'
  and sold = true;
