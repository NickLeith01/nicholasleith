import { ARTIST } from "@/data/catalog";
import { getSmtpTransport, studioFromAddress } from "@/lib/mail";
import { signOrderAction } from "@/lib/order-token";
import { getSiteOrigin } from "@/lib/stripe";

export type OrderEmailLine = {
  kind: "original" | "print";
  productSlug: string;
  title: string;
  quantity: number;
};

export type OrderEmailPayload = {
  sessionId: string;
  paymentIntentId: string;
  buyerEmail: string;
  buyerName: string;
  buyerPhone?: string;
  shippingText: string;
  amountPence: number;
  currency: string;
  lines: OrderEmailLine[];
};

function formatMoney(amountPence: number, currency: string): string {
  const code = currency.toUpperCase() || "GBP";
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: code,
    }).format(amountPence / 100);
  } catch {
    return `£${(amountPence / 100).toFixed(2)}`;
  }
}

function linesBlock(lines: OrderEmailLine[]): string {
  return lines
    .map((line) => `- ${line.title} × ${line.quantity}`)
    .join("\n");
}

/** Artist sale alert + buyer thank-you (authorised, charge at packing). */
export async function sendAuthorisationEmails(
  order: OrderEmailPayload,
): Promise<boolean> {
  const mail = getSmtpTransport();
  if (!mail) {
    console.error("Order emails skipped: SMTP not configured");
    return false;
  }

  const siteOrigin = getSiteOrigin();
  const total = formatMoney(order.amountPence, order.currency);
  const token = signOrderAction("capture", order.paymentIntentId);
  const captureUrl =
    siteOrigin && token
      ? `${siteOrigin}/studio/pack?pi=${encodeURIComponent(order.paymentIntentId)}&token=${encodeURIComponent(token)}`
      : null;
  const stripePaymentUrl = `https://dashboard.stripe.com/payments/${order.paymentIntentId}`;

  const artistBody = [
    "New studio order — card authorised, not charged yet.",
    "",
    `Total: ${total}`,
    `Buyer: ${order.buyerName || "—"}`,
    `Email: ${order.buyerEmail}`,
    order.buyerPhone ? `Phone: ${order.buyerPhone}` : null,
    "",
    "Items:",
    linesBlock(order.lines),
    "",
    "Ship / collect:",
    order.shippingText || "—",
    "",
    "When the work is packed (or just before the 7-day card hold expires):",
    captureUrl
      ? `Charge the card: ${captureUrl}`
      : `Charge the card in Stripe: ${stripePaymentUrl}`,
    "",
    `Stripe payment: ${stripePaymentUrl}`,
    `Checkout session: ${order.sessionId}`,
  ]
    .filter((line) => line !== null)
    .join("\n");

  const buyerBody = [
    `Thank you for your order from ${ARTIST.displayName}.`,
    "",
    "Your card has been authorised. You will not be charged until your order is packed for shipping (or within about 7 days of this authorisation, whichever comes first).",
    "",
    `Order total: ${total}`,
    "",
    "Items:",
    linesBlock(order.lines),
    "",
    "Delivery:",
    order.shippingText || "—",
    "",
    `Questions: ${ARTIST.email}`,
  ].join("\n");

  try {
    await mail.transporter.sendMail({
      from: studioFromAddress(mail.smtpUser),
      to: ARTIST.email,
      replyTo: order.buyerEmail,
      subject: `New order — ${total} (authorised)`,
      text: artistBody,
    });
    await mail.transporter.sendMail({
      from: studioFromAddress(mail.smtpUser),
      to: order.buyerEmail,
      subject: `Thank you — your ${ARTIST.brandMark.replace(/\s+/g, "")} order`,
      text: buyerBody,
    });
    return true;
  } catch (err) {
    console.error("Order authorisation emails failed", err);
    return false;
  }
}

/** Buyer notice that the authorised payment has now been captured. */
export async function sendCapturedBuyerEmail(
  order: OrderEmailPayload,
): Promise<boolean> {
  const mail = getSmtpTransport();
  if (!mail) return false;

  const total = formatMoney(order.amountPence, order.currency);
  const body = [
    `Good news — your order from ${ARTIST.displayName} is being packed.`,
    "",
    `Your card has now been charged ${total}.`,
    "",
    "Items:",
    linesBlock(order.lines),
    "",
    `Questions: ${ARTIST.email}`,
  ].join("\n");

  try {
    await mail.transporter.sendMail({
      from: studioFromAddress(mail.smtpUser),
      to: order.buyerEmail,
      subject: `Your ${ARTIST.brandMark.replace(/\s+/g, "")} order is packing`,
      text: body,
    });
    return true;
  } catch (err) {
    console.error("Order captured email failed", err);
    return false;
  }
}
