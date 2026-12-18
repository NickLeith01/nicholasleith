import { getOriginal, getPrint, originals, prints } from "@/data/catalog";
import { sql, withTransaction, type SqlFn } from "@/lib/db";

let seeded = false;

export type SaleLine = {
  kind: "original" | "print";
  productSlug: string;
  quantity: number;
};

/** Ensure every catalog item has an inventory row; seed catalog sold flags once. */
export async function ensureInventorySeeded() {
  if (seeded) return;
  for (const item of originals) {
    await sql(
      `insert into inventory_originals (slug, sold, sold_at)
       values ($1, $2, case when $2 then now() else null end)
       on conflict (slug) do nothing`,
      [item.slug, Boolean(item.sold)],
    );
  }
  for (const item of prints) {
    await sql(
      `insert into inventory_prints (slug, sold_count)
       values ($1, 0)
       on conflict (slug) do nothing`,
      [item.slug],
    );
  }
  seeded = true;
}

async function purgeExpiredHolds(query: SqlFn = sql) {
  await query("delete from inventory_holds where expires_at <= now()");
}

export async function getOriginalSoldMap(): Promise<Map<string, boolean>> {
  await ensureInventorySeeded();
  const rows = await sql<{ slug: string; sold: boolean }>(
    "select slug, sold from inventory_originals",
  );
  return new Map(rows.map((r) => [r.slug, r.sold]));
}

export async function getPrintSoldCountMap(): Promise<Map<string, number>> {
  await ensureInventorySeeded();
  const rows = await sql<{ slug: string; sold_count: number }>(
    "select slug, sold_count from inventory_prints",
  );
  return new Map(rows.map((r) => [r.slug, Number(r.sold_count) || 0]));
}

export async function isOriginalSold(slug: string): Promise<boolean> {
  await ensureInventorySeeded();
  const catalog = getOriginal(slug);
  if (!catalog) return true;
  const rows = await sql<{ sold: boolean }>(
    "select sold from inventory_originals where slug = $1",
    [slug],
  );
  return rows[0]?.sold ?? Boolean(catalog.sold);
}

export async function getPrintSoldCount(slug: string): Promise<number> {
  await ensureInventorySeeded();
  const rows = await sql<{ sold_count: number }>(
    "select sold_count from inventory_prints where slug = $1",
    [slug],
  );
  return Number(rows[0]?.sold_count) || 0;
}

export async function isPrintSoldOut(slug: string): Promise<boolean> {
  const item = getPrint(slug);
  if (!item) return true;
  const count = await getPrintSoldCount(slug);
  return count >= item.editionSize;
}

async function heldQuantity(
  query: SqlFn,
  kind: "original" | "print",
  slug: string,
): Promise<number> {
  const rows = await query<{ qty: string | number }>(
    `select coalesce(sum(quantity), 0) as qty
     from inventory_holds
     where kind = $1 and product_slug = $2 and expires_at > now()`,
    [kind, slug],
  );
  return Number(rows[0]?.qty) || 0;
}

export async function assertCanCheckout(lines: SaleLine[]): Promise<string | null> {
  await ensureInventorySeeded();
  await purgeExpiredHolds();

  const printQty = new Map<string, number>();
  for (const line of lines) {
    if (line.kind === "original") {
      if (await isOriginalSold(line.productSlug)) {
        const title = getOriginal(line.productSlug)?.title ?? line.productSlug;
        return `${title} is sold.`;
      }
      const held = await heldQuantity(sql, "original", line.productSlug);
      if (held > 0) {
        const title = getOriginal(line.productSlug)?.title ?? line.productSlug;
        return `${title} is reserved in another checkout. Try again shortly.`;
      }
    } else {
      printQty.set(
        line.productSlug,
        (printQty.get(line.productSlug) ?? 0) + line.quantity,
      );
    }
  }

  for (const [slug, qty] of printQty) {
    const item = getPrint(slug);
    if (!item) return `Print unavailable: ${slug}`;
    const sold = await getPrintSoldCount(slug);
    const held = await heldQuantity(sql, "print", slug);
    const left = Math.max(0, item.editionSize - sold - held);
    if (qty > left) {
      if (left === 0) return `${item.title} is sold out.`;
      return `Only ${left} of ${item.title} left in the edition.`;
    }
  }

  return null;
}

/** Soft-reserve stock for an open Stripe Checkout session. */
export async function placeCheckoutHolds(
  sessionId: string,
  lines: SaleLine[],
): Promise<string | null> {
  await ensureInventorySeeded();

  return withTransaction(async (query) => {
    await purgeExpiredHolds(query);

    for (const line of lines) {
      if (line.kind === "original") {
        const rows = await query<{ sold: boolean }>(
          "select sold from inventory_originals where slug = $1 for update",
          [line.productSlug],
        );
        if (!rows[0] || rows[0].sold) {
          return `${getOriginal(line.productSlug)?.title ?? line.productSlug} is sold.`;
        }
        const held = await heldQuantity(query, "original", line.productSlug);
        if (held > 0) {
          return `${getOriginal(line.productSlug)?.title ?? line.productSlug} is reserved in another checkout.`;
        }
        await query(
          `insert into inventory_holds (session_id, kind, product_slug, quantity, expires_at)
           values ($1, 'original', $2, 1, now() + interval '30 minutes')
           on conflict (session_id, kind, product_slug) do update
           set quantity = 1, expires_at = excluded.expires_at`,
          [sessionId, line.productSlug],
        );
      } else {
        const item = getPrint(line.productSlug);
        if (!item) return `Print unavailable: ${line.productSlug}`;
        const qty = Math.max(1, line.quantity);
        const soldRows = await query<{ sold_count: number }>(
          "select sold_count from inventory_prints where slug = $1 for update",
          [line.productSlug],
        );
        const sold = Number(soldRows[0]?.sold_count) || 0;
        const held = await heldQuantity(query, "print", line.productSlug);
        if (sold + held + qty > item.editionSize) {
          const left = Math.max(0, item.editionSize - sold - held);
          if (left === 0) return `${item.title} is sold out.`;
          return `Only ${left} of ${item.title} left in the edition.`;
        }
        await query(
          `insert into inventory_holds (session_id, kind, product_slug, quantity, expires_at)
           values ($1, 'print', $2, $3, now() + interval '30 minutes')
           on conflict (session_id, kind, product_slug) do update
           set quantity = excluded.quantity, expires_at = excluded.expires_at`,
          [sessionId, line.productSlug, qty],
        );
      }
    }
    return null;
  });
}

/**
 * Apply a paid checkout once. Idempotent on session_id.
 * Fails closed if stock cannot be allocated (already sold / edition exhausted)
 * so the payment can be refunded manually.
 */
export async function applyPaidCheckout(
  sessionId: string,
  lines: SaleLine[],
): Promise<{ applied: boolean; error?: string }> {
  await ensureInventorySeeded();

  return withTransaction(async (query) => {
    await purgeExpiredHolds(query);

    const existing = await query<{ session_id: string; outcome: string }>(
      "select session_id, outcome from processed_checkout_sessions where session_id = $1 for update",
      [sessionId],
    );
    if (existing.length > 0) {
      if (existing[0].outcome === "failed") {
        return {
          applied: false,
          error: "Checkout could not allocate stock — refund required.",
        };
      }
      return { applied: false };
    }

    for (const line of lines) {
      if (line.kind === "original") {
        const rows = await query<{ sold: boolean }>(
          "select sold from inventory_originals where slug = $1 for update",
          [line.productSlug],
        );
        if (!rows[0]) {
          const message = `Unknown original: ${line.productSlug}`;
          await query(
            `insert into processed_checkout_sessions (session_id, outcome, error_message)
             values ($1, 'failed', $2)`,
            [sessionId, message],
          );
          return { applied: false, error: message };
        }
        if (rows[0].sold) {
          const title = getOriginal(line.productSlug)?.title ?? line.productSlug;
          const message = `${title} was already sold — refund this payment.`;
          await query(
            `insert into processed_checkout_sessions (session_id, outcome, error_message)
             values ($1, 'failed', $2)`,
            [sessionId, message],
          );
          return { applied: false, error: message };
        }
        const marked = await query<{ slug: string }>(
          `update inventory_originals
           set sold = true, sold_at = now(), stripe_session_id = $2
           where slug = $1 and sold = false
           returning slug`,
          [line.productSlug, sessionId],
        );
        if (marked.length === 0) {
          const title = getOriginal(line.productSlug)?.title ?? line.productSlug;
          const message = `${title} was already sold — refund this payment.`;
          await query(
            `insert into processed_checkout_sessions (session_id, outcome, error_message)
             values ($1, 'failed', $2)`,
            [sessionId, message],
          );
          return { applied: false, error: message };
        }
      } else {
        const item = getPrint(line.productSlug);
        if (!item) {
          const message = `Unknown print: ${line.productSlug}`;
          await query(
            `insert into processed_checkout_sessions (session_id, outcome, error_message)
             values ($1, 'failed', $2)`,
            [sessionId, message],
          );
          return { applied: false, error: message };
        }
        const qty = Math.max(1, line.quantity);
        const updated = await query<{ sold_count: number }>(
          `update inventory_prints
           set sold_count = sold_count + $2, updated_at = now()
           where slug = $1 and sold_count + $2 <= $3
           returning sold_count`,
          [line.productSlug, qty, item.editionSize],
        );
        if (updated.length === 0) {
          const message = `${item.title} edition is sold out — refund this payment.`;
          await query(
            `insert into processed_checkout_sessions (session_id, outcome, error_message)
             values ($1, 'failed', $2)`,
            [sessionId, message],
          );
          return { applied: false, error: message };
        }
      }
    }

    await query("delete from inventory_holds where session_id = $1", [sessionId]);
    await query(
      `insert into processed_checkout_sessions (session_id, outcome)
       values ($1, 'applied')`,
      [sessionId],
    );

    return { applied: true };
  });
}

/**
 * Undo stock taken for an authorised (not yet captured) checkout when the
 * card hold is canceled or expires.
 */
export async function releaseAuthorizedCheckout(
  sessionId: string,
  lines: SaleLine[],
): Promise<void> {
  await ensureInventorySeeded();
  await withTransaction(async (query) => {
    for (const line of lines) {
      if (line.kind === "original") {
        await query(
          `update inventory_originals
           set sold = false, sold_at = null, stripe_session_id = null
           where slug = $1 and stripe_session_id = $2 and sold = true`,
          [line.productSlug, sessionId],
        );
      } else {
        const qty = Math.max(1, line.quantity);
        await query(
          `update inventory_prints
           set sold_count = greatest(sold_count - $2, 0), updated_at = now()
           where slug = $1`,
          [line.productSlug, qty],
        );
      }
    }
  });
}

export async function originalsWithInventory() {
  const soldMap = await getOriginalSoldMap();
  return originals.map((item) => ({
    ...item,
    sold: soldMap.get(item.slug) ?? Boolean(item.sold),
  }));
}

export async function printsWithInventory() {
  const counts = await getPrintSoldCountMap();
  return prints.map((item) => {
    const soldCount = counts.get(item.slug) ?? 0;
    return {
      ...item,
      soldCount,
      sold: soldCount >= item.editionSize,
    };
  });
}
