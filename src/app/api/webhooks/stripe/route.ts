import { NextResponse } from "next/server";
import type Stripe from "stripe";
import { fulfillPaidSession } from "@/lib/fulfill-checkout";
import {
  cancelAuthorisedOrder,
  captureExpiringAuthorisations,
} from "@/lib/orders";
import { getStripe } from "@/lib/stripe";

export const runtime = "nodejs";

const FULFILL_EVENTS = new Set([
  "checkout.session.completed",
  "checkout.session.async_payment_succeeded",
]);

const CANCEL_EVENTS = new Set([
  "payment_intent.canceled",
]);

export async function POST(request: Request) {
  const stripe = getStripe();
  const webhookSecret = process.env.STRIPE_WEBHOOK_SECRET?.trim();
  if (!stripe || !webhookSecret) {
    return NextResponse.json(
      { ok: false, message: "Webhook not configured." },
      { status: 503 },
    );
  }

  const signature = request.headers.get("stripe-signature");
  if (!signature) {
    return NextResponse.json({ ok: false, message: "Missing signature." }, { status: 400 });
  }

  const rawBody = await request.text();
  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, signature, webhookSecret);
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid signature." }, { status: 400 });
  }

  try {
    if (FULFILL_EVENTS.has(event.type)) {
      const session = event.data.object as Stripe.Checkout.Session;
      await fulfillPaidSession(session.id);
      return NextResponse.json({ ok: true });
    }

    if (CANCEL_EVENTS.has(event.type)) {
      const intent = event.data.object as Stripe.PaymentIntent;
      await cancelAuthorisedOrder(intent.id);
      return NextResponse.json({ ok: true });
    }

    // Opportunistic sweep when any other Stripe event arrives.
    await captureExpiringAuthorisations();
    return NextResponse.json({ ok: true, ignored: true });
  } catch {
    console.error("Stripe webhook processing failed");
    return NextResponse.json(
      { ok: false, message: "Webhook processing failed." },
      { status: 500 },
    );
  }
}
