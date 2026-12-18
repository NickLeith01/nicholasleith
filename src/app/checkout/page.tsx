"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import {
  formatGBP,
  getOriginal,
  isAllowedCartImage,
  type ShippingTier,
} from "@/data/catalog";
import { useCart } from "@/lib/cart";
import {
  calculateShipping,
  INTERNATIONAL_SHIPPING_POLICY,
  SHIPPING_COUNTRIES,
  type ShippingCartItem,
} from "@/lib/shipping";
import styles from "./checkout.module.css";

const COUNTRY_LABELS: Record<string, string> = {
  GB: "United Kingdom",
  IE: "Ireland",
  FR: "France",
  DE: "Germany",
  NL: "Netherlands",
  BE: "Belgium",
  ES: "Spain",
  IT: "Italy",
  PT: "Portugal",
  AT: "Austria",
  SE: "Sweden",
  DK: "Denmark",
  US: "United States",
  CA: "Canada",
  AU: "Australia",
  NZ: "New Zealand",
  JP: "Japan",
  SG: "Singapore",
  AE: "United Arab Emirates",
  CH: "Switzerland",
  NO: "Norway",
};

function tierForLine(productSlug: string, kind: "original" | "print"): ShippingTier {
  if (kind === "print") return "small";
  return getOriginal(productSlug)?.shippingTier ?? "medium";
}

export default function CheckoutPage() {
  const { lines, subtotalGBP, itemCount } = useCart();
  const [countryCode, setCountryCode] = useState("GB");
  const [deliveryMethod, setDeliveryMethod] = useState<"ship" | "pickup">("ship");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const shippingItems: ShippingCartItem[] = useMemo(
    () =>
      lines.map((line) => ({
        tier: tierForLine(line.productSlug, line.kind),
        quantity: line.quantity,
        title: line.title,
      })),
    [lines],
  );

  const shippingPreview = useMemo(() => {
    if (deliveryMethod === "pickup") {
      return {
        cost: 0 as const,
        status: "FREE" as const,
        label: "London pickup",
        zone: "UK" as const,
      };
    }
    return calculateShipping(shippingItems, countryCode);
  }, [shippingItems, countryCode, deliveryMethod]);

  const quoteTitles = lines.map((line) => line.title).join(", ");
  const quoteMailto = `mailto:hello@nicholasleith.com?subject=${encodeURIComponent(
    `International shipping quote — ${quoteTitles}`,
  )}&body=${encodeURIComponent(
    `Hello,\n\nPlease quote international shipping for:\n${quoteTitles}\n\nDestination country: ${COUNTRY_LABELS[countryCode] || countryCode}\nPostcode: \n\nThank you.`,
  )}`;

  async function onPay(e: React.FormEvent) {
    e.preventDefault();
    if (shippingPreview.status === "QUOTE_REQUIRED") return;

    setLoading(true);
    setMessage("");
    try {
      const res = await fetch("/api/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          countryCode,
          deliveryMethod: countryCode === "GB" ? deliveryMethod : "ship",
          lines: lines.map((l) => ({
            productSlug: l.productSlug,
            kind: l.kind,
            optionId: l.optionId,
            quantity: l.quantity,
          })),
        }),
      });
      const data = (await res.json()) as {
        ok: boolean;
        message: string;
        checkoutUrl?: string;
        readyForStripe?: boolean;
        quoteRequired?: boolean;
      };

      if (data.checkoutUrl) {
        const url = new URL(data.checkoutUrl);
        if (url.protocol === "https:" && url.hostname.endsWith("stripe.com")) {
          window.location.href = data.checkoutUrl;
          return;
        }
        setMessage("Unexpected checkout host.");
        return;
      }

      setMessage(
        data.message ||
          (data.readyForStripe === false
            ? "Stripe is not connected yet."
            : "Could not start checkout."),
      );
    } catch {
      setMessage("Could not start checkout.");
    } finally {
      setLoading(false);
    }
  }

  if (itemCount === 0) {
    return (
      <div className={styles.page}>
        <p>
          Your cart is empty. <Link href="/cart">Return to cart</Link>.
        </p>
      </div>
    );
  }

  const shippingAmount =
    shippingPreview.status === "QUOTE_REQUIRED"
      ? null
      : shippingPreview.cost;
  const estimatedTotal =
    shippingAmount == null ? null : subtotalGBP + shippingAmount;

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1>Checkout</h1>
        <Link href="/cart" className="link-underline">
          Edit cart
        </Link>
      </div>

      <div className={styles.layout}>
        <form className={styles.form} onSubmit={onPay}>
          <h2>Delivery</h2>
          <label className={styles.field}>
            <span>Country</span>
            <select
              value={countryCode}
              onChange={(e) => {
                const next = e.target.value;
                setCountryCode(next);
                if (next !== "GB") setDeliveryMethod("ship");
              }}
            >
              {SHIPPING_COUNTRIES.map((code) => (
                <option key={code} value={code}>
                  {COUNTRY_LABELS[code] || code}
                </option>
              ))}
            </select>
          </label>

          {countryCode === "GB" && (
            <fieldset className={styles.method}>
              <legend>Method</legend>
              <label>
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === "ship"}
                  onChange={() => setDeliveryMethod("ship")}
                />
                Free insured UK delivery
              </label>
              <label>
                <input
                  type="radio"
                  name="deliveryMethod"
                  checked={deliveryMethod === "pickup"}
                  onChange={() => setDeliveryMethod("pickup")}
                />
                London pickup
              </label>
            </fieldset>
          )}

          <p className={styles.hint}>
            {shippingPreview.status === "QUOTE_REQUIRED"
              ? "This order needs a courier quote before payment."
              : "You’ll complete payment securely on Stripe. Card, Apple Pay, and Google Pay appear there when available."}
          </p>
          {countryCode !== "GB" && (
            <p className={styles.hint}>{INTERNATIONAL_SHIPPING_POLICY}</p>
          )}


          {shippingPreview.status === "QUOTE_REQUIRED" ? (
            <a className="btn btn-block" href={quoteMailto}>
              Request International Shipping Quote
            </a>
          ) : (
            <button type="submit" className="btn btn-block" disabled={loading}>
              {loading ? "Connecting to Stripe…" : "Pay with Stripe"}
            </button>
          )}
          {message && <p className={styles.message}>{message}</p>}
        </form>

        <aside className={styles.summary}>
          {lines.map((line) => {
            const img = isAllowedCartImage(line.image)
              ? line.image
              : "/art/hero-still.jpg";
            return (
              <div
                key={`${line.productSlug}-${line.optionId ?? ""}`}
                className={styles.summaryItem}
              >
                <div className={styles.thumbWrap}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={img} alt="" />
                  <span>{line.quantity}</span>
                </div>
                <div>
                  <div>{line.title}</div>
                  {line.optionLabel && (
                    <div className={styles.meta}>{line.optionLabel}</div>
                  )}
                </div>
                <div>{formatGBP(line.unitPriceGBP * line.quantity)}</div>
              </div>
            );
          })}
          <div className={styles.totals}>
            <div>
              <span>Subtotal</span>
              <span>{formatGBP(subtotalGBP)}</span>
            </div>
            <div>
              <span>Shipping</span>
              <span>
                {shippingPreview.status === "QUOTE_REQUIRED"
                  ? "Quote required"
                  : formatGBP(shippingPreview.cost)}
              </span>
            </div>
            <div className={styles.grand}>
              <span>Total</span>
              <strong>
                {estimatedTotal == null
                  ? "Quote required"
                  : `GBP ${formatGBP(estimatedTotal)}`}
              </strong>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
