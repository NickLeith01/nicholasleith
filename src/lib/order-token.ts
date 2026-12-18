import { createHmac, timingSafeEqual } from "node:crypto";

function signingSecret(): string | null {
  return (
    process.env.ORDER_ACTION_SECRET?.trim() ||
    process.env.STRIPE_WEBHOOK_SECRET?.trim() ||
    null
  );
}

export function signOrderAction(
  action: "capture",
  paymentIntentId: string,
): string | null {
  const secret = signingSecret();
  if (!secret || !paymentIntentId.startsWith("pi_")) return null;
  return createHmac("sha256", secret)
    .update(`${action}:${paymentIntentId}`)
    .digest("hex");
}

export function verifyOrderAction(
  action: "capture",
  paymentIntentId: string,
  token: string,
): boolean {
  const expected = signOrderAction(action, paymentIntentId);
  if (!expected || !token || token.length !== expected.length) return false;
  try {
    return timingSafeEqual(Buffer.from(token), Buffer.from(expected));
  } catch {
    return false;
  }
}
