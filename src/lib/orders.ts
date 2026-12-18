import type Stripe from "stripe";
import { getOriginal, getPrint } from "@/data/catalog";
import { sql } from "@/lib/db";
import {
  sendAuthorisationEmails,
  sendCapturedBuyerEmail,
  type OrderEmailLine,
  type OrderEmailPayload,
} from "@/lib/order-emails";
import { releaseAuthorizedCheckout, type SaleLine } from "@/lib/inventory";
import { getStripe } from "@/lib/stripe";

export type CheckoutOrderRow = {
  session_id: string;
  payment_intent_id: string | null;
  status: "authorized" | "captured" | "canceled";
  authorized_at: Date | string;
  buyer_email: string | null;
  buyer_name: string | null;
  buyer_phone: string | null;
  shipping_text: string | null;
  amount_pence: number | null;
  currency: string;
  lines_json: string;
  emails_sent_at: Date | string | null;
  buyer_charged_email_at: Date | string | null;
};

function formatAddress(
  address: Stripe.Address | null | undefined,
): string {
  if (!address) return "";
  return [
    address.line1,
    address.line2,
    address.city,
    address.state,
    address.postal_code,
    address.country,
  ]
    .filter(Boolean)
    .join(", ");
}

export function orderLinesFromSales(
  sales: SaleLine[],
  lineItems: Stripe.LineItem[],
): OrderEmailLine[] {
  const titles = new Map<string, string>();
  for (const item of lineItems) {
    const product = item.price?.product;
    const meta =
      product && typeof product !== "string" && !("deleted" in product && product.deleted)
        ? product.metadata
        : undefined;
    if (meta?.productSlug && meta.kind) {
      titles.set(
        `${meta.kind}:${meta.productSlug}`,
        item.description || meta.productSlug,
      );
    }
  }

  return sales.map((sale) => {
    const catalogTitle =
      sale.kind === "original"
        ? getOriginal(sale.productSlug)?.title
        : getPrint(sale.productSlug)?.title;
    return {
      kind: sale.kind,
      productSlug: sale.productSlug,
      quantity: sale.quantity,
      title:
        titles.get(`${sale.kind}:${sale.productSlug}`) ||
        catalogTitle ||
        sale.productSlug,
    };
  });
}

export function payloadFromSession(
  session: Stripe.Checkout.Session,
  paymentIntentId: string,
  lines: OrderEmailLine[],
): OrderEmailPayload | null {
  const email = session.customer_details?.email?.trim();
  if (!email) return null;

  const sessionExtras = session as Stripe.Checkout.Session & {
    shipping_details?: { address?: Stripe.Address | null } | null;
    collected_information?: {
      shipping_details?: { address?: Stripe.Address | null } | null;
    } | null;
  };

  const shipping =
    session.metadata?.deliveryMethod === "pickup"
      ? "London pickup"
      : formatAddress(sessionExtras.collected_information?.shipping_details?.address) ||
        formatAddress(sessionExtras.shipping_details?.address) ||
        formatAddress(session.customer_details?.address) ||
        "Address on Stripe Checkout";

  return {
    sessionId: session.id,
    paymentIntentId,
    buyerEmail: email,
    buyerName: session.customer_details?.name?.trim() || "",
    buyerPhone: session.customer_details?.phone?.trim() || undefined,
    shippingText: shipping,
    amountPence: session.amount_total ?? 0,
    currency: session.currency || "gbp",
    lines,
  };
}

export async function recordAuthorisedOrder(
  payload: OrderEmailPayload,
): Promise<void> {
  await sql(
    `insert into checkout_orders (
       session_id, payment_intent_id, status, buyer_email, buyer_name,
       buyer_phone, shipping_text, amount_pence, currency, lines_json
     ) values ($1,$2,'authorized',$3,$4,$5,$6,$7,$8,$9)
     on conflict (session_id) do nothing`,
    [
      payload.sessionId,
      payload.paymentIntentId,
      payload.buyerEmail,
      payload.buyerName || null,
      payload.buyerPhone || null,
      payload.shippingText,
      payload.amountPence,
      payload.currency,
      JSON.stringify(payload.lines),
    ],
  );
}

export async function sendAuthorisationEmailsOnce(
  payload: OrderEmailPayload,
): Promise<void> {
  const rows = await sql<{ emails_sent_at: Date | string | null }>(
    "select emails_sent_at from checkout_orders where session_id = $1",
    [payload.sessionId],
  );
  if (rows[0]?.emails_sent_at) return;

  const sent = await sendAuthorisationEmails(payload);
  if (!sent) return;

  await sql(
    `update checkout_orders
     set emails_sent_at = now()
     where session_id = $1 and emails_sent_at is null`,
    [payload.sessionId],
  );
}

function rowToPayload(row: CheckoutOrderRow): OrderEmailPayload | null {
  if (!row.payment_intent_id || !row.buyer_email) return null;
  let lines: OrderEmailLine[] = [];
  try {
    lines = JSON.parse(row.lines_json) as OrderEmailLine[];
  } catch {
    return null;
  }
  return {
    sessionId: row.session_id,
    paymentIntentId: row.payment_intent_id,
    buyerEmail: row.buyer_email,
    buyerName: row.buyer_name || "",
    buyerPhone: row.buyer_phone || undefined,
    shippingText: row.shipping_text || "",
    amountPence: row.amount_pence ?? 0,
    currency: row.currency || "gbp",
    lines,
  };
}

export async function getOrderByPaymentIntent(
  paymentIntentId: string,
): Promise<CheckoutOrderRow | null> {
  const rows = await sql<CheckoutOrderRow>(
    "select * from checkout_orders where payment_intent_id = $1",
    [paymentIntentId],
  );
  return rows[0] ?? null;
}

/** Capture an authorised PaymentIntent and notify the buyer. */
export async function captureOrderPayment(
  paymentIntentId: string,
): Promise<{ ok: true } | { ok: false; message: string }> {
  const stripe = getStripe();
  if (!stripe) return { ok: false, message: "Stripe is not configured." };

  const order = await getOrderByPaymentIntent(paymentIntentId);
  if (!order) return { ok: false, message: "Order not found." };
  if (order.status === "captured") return { ok: true };
  if (order.status === "canceled") {
    return { ok: false, message: "This authorisation was canceled." };
  }

  try {
    const pi = await stripe.paymentIntents.retrieve(paymentIntentId);
    if (pi.status === "succeeded") {
      await markOrderCaptured(order.session_id, order);
      return { ok: true };
    }
    if (pi.status !== "requires_capture") {
      return {
        ok: false,
        message: `Payment cannot be captured (status: ${pi.status}).`,
      };
    }
    await stripe.paymentIntents.capture(paymentIntentId);
  } catch (err) {
    console.error("Payment capture failed", err);
    return { ok: false, message: "Stripe could not capture this payment." };
  }

  await markOrderCaptured(order.session_id, order);
  return { ok: true };
}

async function markOrderCaptured(
  sessionId: string,
  order: CheckoutOrderRow,
): Promise<void> {
  await sql(
    `update checkout_orders
     set status = 'captured', captured_at = now()
     where session_id = $1 and status = 'authorized'`,
    [sessionId],
  );

  if (order.buyer_charged_email_at) return;
  const payload = rowToPayload(order);
  if (!payload) return;
  const sent = await sendCapturedBuyerEmail(payload);
  if (sent) {
    await sql(
      `update checkout_orders
       set buyer_charged_email_at = now()
       where session_id = $1 and buyer_charged_email_at is null`,
      [sessionId],
    );
  }
}

/** Release stock when a card hold expires or is canceled. */
export async function cancelAuthorisedOrder(
  paymentIntentId: string,
): Promise<void> {
  const order = await getOrderByPaymentIntent(paymentIntentId);
  if (!order || order.status !== "authorized") return;

  let lines: SaleLine[] = [];
  try {
    const parsed = JSON.parse(order.lines_json) as OrderEmailLine[];
    lines = parsed.map((line) => ({
      kind: line.kind,
      productSlug: line.productSlug,
      quantity: line.quantity,
    }));
  } catch {
    lines = [];
  }

  await releaseAuthorizedCheckout(order.session_id, lines);
  await sql(
    `update checkout_orders
     set status = 'canceled', canceled_at = now()
     where session_id = $1 and status = 'authorized'`,
    [order.session_id],
  );
}

/**
 * Capture holds older than 6 days so fees/stock are not lost when packing is late.
 * Safe to call from webhooks (opportunistic; no cron required).
 */
export async function captureExpiringAuthorisations(): Promise<void> {
  const rows = await sql<CheckoutOrderRow>(
    `select * from checkout_orders
     where status = 'authorized'
       and payment_intent_id is not null
       and authorized_at <= now() - interval '6 days'
     order by authorized_at asc
     limit 10`,
  );

  for (const row of rows) {
    if (!row.payment_intent_id) continue;
    await captureOrderPayment(row.payment_intent_id);
  }
}
