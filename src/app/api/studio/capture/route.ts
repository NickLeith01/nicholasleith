import { NextResponse } from "next/server";
import { verifyOrderAction } from "@/lib/order-token";
import { captureOrderPayment } from "@/lib/orders";
import { clientKeyFromRequest, rateLimit } from "@/lib/rate-limit";

const CAPTURE_RATE = { limit: 20, windowMs: 15 * 60_000 };

export async function POST(request: Request) {
  const limited = await rateLimit(
    `studio-capture:${clientKeyFromRequest(request)}`,
    CAPTURE_RATE,
  );
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, message: "Too many attempts. Try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  let body: { paymentIntentId?: unknown; token?: unknown };
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid request." }, { status: 400 });
  }

  const paymentIntentId =
    typeof body.paymentIntentId === "string" ? body.paymentIntentId.trim() : "";
  const token = typeof body.token === "string" ? body.token.trim() : "";

  if (!paymentIntentId.startsWith("pi_") || !verifyOrderAction("capture", paymentIntentId, token)) {
    return NextResponse.json({ ok: false, message: "Invalid or expired link." }, { status: 403 });
  }

  const result = await captureOrderPayment(paymentIntentId);
  if (!result.ok) {
    return NextResponse.json({ ok: false, message: result.message }, { status: 400 });
  }

  return NextResponse.json({ ok: true });
}
