import { NextResponse } from "next/server";
import {
  getOriginal,
  getPrint,
  resolveOriginalPrice,
  resolvePrintPrice,
  type ShippingTier,
} from "@/data/catalog";
import {
  calculateShipping,
  SHIPPING_COUNTRIES,
  type ShippingCartItem,
} from "@/lib/shipping";
import { assertCanCheckout, placeCheckoutHolds } from "@/lib/inventory";
import { clientKeyFromRequest, rateLimit } from "@/lib/rate-limit";
import { getSiteOrigin, getStripe, isTrustedCheckoutRequest } from "@/lib/stripe";

type IncomingLine = {
  productSlug?: string;
  kind?: "original" | "print";
  optionId?: string;
  quantity?: number;
};

const MAX_CHECKOUT_LINES = 40;
const ALLOWED_COUNTRIES = new Set<string>(SHIPPING_COUNTRIES);
const CHECKOUT_RATE = { limit: 5, windowMs: 10 * 60_000 };
const HOLD_SLOT_RATE = { limit: 3, windowMs: 30 * 60_000 };

/**
 * Stripe Checkout Session.
 * Re-prices every line from the server catalog — never trusts client prices.
 * Never hardcode keys. Redirect URLs must be https Stripe hosts only.
 */
export async function POST(request: Request) {
  const siteOrigin = getSiteOrigin();
  if (!siteOrigin) {
    return NextResponse.json(
      { ok: false, message: "Checkout is not configured." },
      { status: 503 },
    );
  }

  if (!isTrustedCheckoutRequest(request, siteOrigin)) {
    return NextResponse.json({ ok: false, message: "Forbidden." }, { status: 403 });
  }

  const clientKey = clientKeyFromRequest(request);
  const limited = await rateLimit(`checkout:${clientKey}`, CHECKOUT_RATE);
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, message: "Too many checkout attempts. Please wait a moment." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  let body: {
    lines?: IncomingLine[];
    countryCode?: string;
    deliveryMethod?: "ship" | "pickup";
  } = {};
  try {
    body = (await request.json()) as typeof body;
  } catch {
    return NextResponse.json({ ok: false, message: "Invalid cart payload." }, { status: 400 });
  }

  const lines = Array.isArray(body.lines) ? body.lines : [];
  if (lines.length === 0) {
    return NextResponse.json({ ok: false, message: "Cart is empty." }, { status: 400 });
  }
  if (lines.length > MAX_CHECKOUT_LINES) {
    return NextResponse.json(
      { ok: false, message: "Too many items in cart." },
      { status: 400 },
    );
  }

  const countryCode = (body.countryCode || "").toUpperCase();
  if (!ALLOWED_COUNTRIES.has(countryCode)) {
    return NextResponse.json(
      { ok: false, message: "Please choose a delivery country." },
      { status: 400 },
    );
  }

  const deliveryMethod = body.deliveryMethod === "pickup" ? "pickup" : "ship";
  if (deliveryMethod === "pickup" && countryCode !== "GB") {
    return NextResponse.json(
      { ok: false, message: "London pickup is only available for UK orders." },
      { status: 400 },
    );
  }

  const stripeLines: {
    productSlug: string;
    kind: "original" | "print";
    optionId?: string;
    quantity: number;
    unitPriceGBP: number;
    title: string;
    image?: string;
    shippingTier: ShippingTier;
  }[] = [];

  for (const line of lines) {
    if (!line.productSlug || (line.kind !== "original" && line.kind !== "print")) {
      return NextResponse.json({ ok: false, message: "Invalid line item." }, { status: 400 });
    }
    if (line.kind === "print" && !line.optionId) {
      return NextResponse.json(
        { ok: false, message: "Print size is required." },
        { status: 400 },
      );
    }

    const quantity = Math.max(1, Math.min(20, Number(line.quantity) || 1));
    const unit =
      line.kind === "original"
        ? resolveOriginalPrice(line.productSlug)
        : resolvePrintPrice(line.productSlug, line.optionId);

    if (unit == null) {
      return NextResponse.json(
        { ok: false, message: `Item unavailable: ${line.productSlug}` },
        { status: 400 },
      );
    }

    if (line.kind === "original") {
      const item = getOriginal(line.productSlug);
      if (!item) {
        return NextResponse.json(
          { ok: false, message: `Item unavailable: ${line.productSlug}` },
          { status: 400 },
        );
      }
      stripeLines.push({
        productSlug: item.slug,
        kind: "original",
        quantity: 1,
        unitPriceGBP: unit,
        title: `${item.title}, ${item.year}`,
        image: item.image,
        shippingTier: item.shippingTier,
      });
    } else {
      const item = getPrint(line.productSlug);
      const size = item?.sizes.find((s) => s.id === line.optionId);
      if (!item || !size) {
        return NextResponse.json(
          { ok: false, message: `Item unavailable: ${line.productSlug}` },
          { status: 400 },
        );
      }
      stripeLines.push({
        productSlug: item.slug,
        kind: "print",
        optionId: size.id,
        quantity,
        unitPriceGBP: unit,
        title: `${item.title}, ${item.year} — ${size.label}`,
        image: item.image,
        // Prints use the small original tier until print-specific rates exist.
        shippingTier: "small",
      });
    }
  }

  const shippingItems: ShippingCartItem[] = stripeLines.map((line) => ({
    tier: line.shippingTier,
    quantity: line.quantity,
    title: line.title,
  }));

  const shipping =
    deliveryMethod === "pickup"
      ? {
          cost: 0 as const,
          status: "FREE" as const,
          label: "London pickup",
          zone: "UK" as const,
        }
      : calculateShipping(shippingItems, countryCode);

  if (shipping.status === "QUOTE_REQUIRED") {
    return NextResponse.json(
      {
        ok: false,
        quoteRequired: true,
        shipping,
        message:
          "This cart needs an international courier quote. Please request a quote instead of checking out online.",
      },
      { status: 400 },
    );
  }

  const subtotalGBP = stripeLines.reduce(
    (n, l) => n + l.unitPriceGBP * l.quantity,
    0,
  );

  const stockError = await assertCanCheckout(
    stripeLines.map((line) => ({
      kind: line.kind,
      productSlug: line.productSlug,
      quantity: line.quantity,
    })),
  );
  if (stockError) {
    return NextResponse.json({ ok: false, message: stockError }, { status: 409 });
  }

  const stripe = getStripe();
  if (!stripe) {
    return NextResponse.json({
      ok: true,
      readyForStripe: false,
      subtotalGBP,
      shipping,
      lines: stripeLines.map(({ image: _image, shippingTier: _tier, ...rest }) => rest),
      message: "Checkout pricing confirmed. Payment is not available yet.",
    });
  }

  const holdSlots = await rateLimit(`checkout-holds:${clientKey}`, HOLD_SLOT_RATE);
  if (!holdSlots.ok) {
    return NextResponse.json(
      {
        ok: false,
        message: "You already have open checkouts. Finish or wait before starting another.",
      },
      {
        status: 429,
        headers: { "Retry-After": String(holdSlots.retryAfterSec) },
      },
    );
  }

  const cartSnapshot = JSON.stringify(
    stripeLines.map((line) => ({
      kind: line.kind,
      productSlug: line.productSlug,
      quantity: line.quantity,
    })),
  ).slice(0, 500);

  try {
    const session = await stripe.checkout.sessions.create({
      mode: "payment",
      success_url: `${siteOrigin}/checkout/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${siteOrigin}/checkout`,
      billing_address_collection: "required",
      phone_number_collection: { enabled: true },
      // Authorise at checkout; capture when packing (or before the ~7-day hold ends).
      payment_intent_data: {
        capture_method: "manual",
        description: "LEITH studio order",
      },
      shipping_address_collection:
        deliveryMethod === "pickup"
          ? undefined
          : {
              allowed_countries: [countryCode as (typeof SHIPPING_COUNTRIES)[number]],
            },
      shipping_options: [
        {
          shipping_rate_data: {
            type: "fixed_amount",
            fixed_amount: {
              amount: Math.round(shipping.cost * 100),
              currency: "gbp",
            },
            display_name: shipping.label,
          },
        },
      ],
      line_items: stripeLines.map((line) => ({
        quantity: line.quantity,
        price_data: {
          currency: "gbp",
          unit_amount: Math.round(line.unitPriceGBP * 100),
          product_data: {
            name: line.title,
            ...(line.image ? { images: [`${siteOrigin}${line.image}`] } : {}),
            metadata: {
              productSlug: line.productSlug,
              kind: line.kind,
              shippingTier: line.shippingTier,
              ...(line.optionId ? { optionId: line.optionId } : {}),
            },
          },
        },
      })),
      metadata: {
        source: "studio-gallery",
        countryCode,
        deliveryMethod,
        shippingStatus: shipping.status,
        cart: cartSnapshot,
      },
    });

    if (!session.url || !session.url.startsWith("https://")) {
      return NextResponse.json(
        { ok: false, message: "Stripe did not return a checkout URL." },
        { status: 502 },
      );
    }

    const checkoutHost = new URL(session.url).hostname;
    if (!checkoutHost.endsWith("stripe.com")) {
      return NextResponse.json(
        { ok: false, message: "Unexpected checkout host." },
        { status: 502 },
      );
    }

    const holdError = await placeCheckoutHolds(
      session.id,
      stripeLines.map((line) => ({
        kind: line.kind,
        productSlug: line.productSlug,
        quantity: line.quantity,
      })),
    );
    if (holdError) {
      try {
        await stripe.checkout.sessions.expire(session.id);
      } catch {
        /* session may already be unusable */
      }
      return NextResponse.json({ ok: false, message: holdError }, { status: 409 });
    }

    return NextResponse.json({
      ok: true,
      readyForStripe: true,
      subtotalGBP,
      shipping,
      checkoutUrl: session.url,
      message: "Redirecting to Stripe Checkout.",
    });
  } catch {
    console.error("Stripe checkout session failed");
    return NextResponse.json(
      { ok: false, message: "Could not start Stripe Checkout." },
      { status: 502 },
    );
  }
}
