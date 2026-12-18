import type Stripe from "stripe";
import { applyPaidCheckout, type SaleLine } from "@/lib/inventory";
import {
  captureExpiringAuthorisations,
  orderLinesFromSales,
  payloadFromSession,
  recordAuthorisedOrder,
  sendAuthorisationEmailsOnce,
} from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

function saleLinesFromSession(
  session: Stripe.Checkout.Session,
  lineItems: Stripe.LineItem[],
): SaleLine[] {
  const lines: SaleLine[] = [];

  for (const item of lineItems) {
    const product = item.price?.product;
    const meta =
      product && typeof product !== "string" && !("deleted" in product && product.deleted)
        ? product.metadata
        : undefined;

    const kind = meta?.kind;
    const productSlug = meta?.productSlug;
    if ((kind !== "original" && kind !== "print") || !productSlug) continue;

    lines.push({
      kind,
      productSlug,
      quantity: Math.max(1, item.quantity ?? 1),
    });
  }

  if (lines.length === 0 && session.metadata?.cart) {
    try {
      const parsed = JSON.parse(session.metadata.cart) as SaleLine[];
      if (Array.isArray(parsed)) {
        for (const line of parsed) {
          if (
            (line.kind === "original" || line.kind === "print") &&
            typeof line.productSlug === "string"
          ) {
            lines.push({
              kind: line.kind,
              productSlug: line.productSlug,
              quantity: Math.max(1, Number(line.quantity) || 1),
            });
          }
        }
      }
    } catch {
      /* ignore */
    }
  }

  return lines;
}

function paymentIntentIdOf(
  session: Stripe.Checkout.Session,
): string | null {
  const pi = session.payment_intent;
  if (!pi) return null;
  if (typeof pi === "string") return pi.startsWith("pi_") ? pi : null;
  return pi.id?.startsWith("pi_") ? pi.id : null;
}

function isAuthorisedOrPaid(session: Stripe.Checkout.Session): boolean {
  if (session.payment_status === "paid") return true;
  const pi = session.payment_intent;
  if (pi && typeof pi !== "string" && pi.status === "requires_capture") {
    return true;
  }
  return false;
}

/**
 * Reserve inventory after Checkout authorises (manual capture) or pays.
 * Sends studio + buyer emails once. Idempotent on session id.
 */
export async function fulfillPaidSession(sessionId: string): Promise<void> {
  if (!sessionId.startsWith("cs_")) return;
  const stripe = getStripe();
  if (!stripe) return;

  const session = await stripe.checkout.sessions.retrieve(sessionId, {
    expand: ["line_items.data.price.product", "payment_intent"],
  });

  if (!isAuthorisedOrPaid(session)) {
    return;
  }

  const lineItems = session.line_items?.data ?? [];
  const sales = saleLinesFromSession(session, lineItems);
  if (sales.length === 0) return;

  const result = await applyPaidCheckout(sessionId, sales);
  if (result.error) {
    console.error("Checkout fulfillment needs cancel/refund", sessionId);
    return;
  }

  const paymentIntentId = paymentIntentIdOf(session);
  if (paymentIntentId) {
    const emailLines = orderLinesFromSales(sales, lineItems);
    const payload = payloadFromSession(session, paymentIntentId, emailLines);
    if (payload) {
      await recordAuthorisedOrder(payload);
      await sendAuthorisationEmailsOnce(payload);
    }
  }

  try {
    await captureExpiringAuthorisations();
  } catch (err) {
    console.error("Expiring capture sweep failed", err);
  }
}
