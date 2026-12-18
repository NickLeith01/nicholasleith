import Link from "next/link";
import { getOrderByPaymentIntent } from "@/lib/orders";
import { verifyOrderAction } from "@/lib/order-token";
import { CaptureButton } from "./CaptureButton";
import styles from "./pack.module.css";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ pi?: string; token?: string }>;
};

function formatMoney(amountPence: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-GB", {
      style: "currency",
      currency: (currency || "gbp").toUpperCase(),
    }).format(amountPence / 100);
  } catch {
    return `£${(amountPence / 100).toFixed(2)}`;
  }
}

export default async function StudioPackPage({ searchParams }: Props) {
  const { pi, token } = await searchParams;
  const paymentIntentId = pi?.trim() || "";
  const actionToken = token?.trim() || "";

  const invalid =
    !paymentIntentId.startsWith("pi_") ||
    !actionToken ||
    !verifyOrderAction("capture", paymentIntentId, actionToken);

  if (invalid) {
    return (
      <div className={styles.page}>
        <div className={styles.head}>
          <h1>Packing link</h1>
          <Link href="/" className="link-underline">
            Home
          </Link>
        </div>
        <p className={styles.hint}>This packing link is invalid or expired.</p>
      </div>
    );
  }

  const order = await getOrderByPaymentIntent(paymentIntentId);
  if (!order) {
    return (
      <div className={styles.page}>
        <div className={styles.head}>
          <h1>Packing link</h1>
          <Link href="/" className="link-underline">
            Home
          </Link>
        </div>
        <p className={styles.hint}>Order not found for this payment.</p>
      </div>
    );
  }

  let linesLabel = "";
  try {
    const lines = JSON.parse(order.lines_json) as {
      title?: string;
      quantity?: number;
    }[];
    linesLabel = lines
      .map((line) => `${line.title || "Item"} × ${line.quantity || 1}`)
      .join("\n");
  } catch {
    linesLabel = "See Stripe for line items.";
  }

  const total = formatMoney(order.amount_pence ?? 0, order.currency);
  const alreadyCaptured = order.status === "captured";
  const canceled = order.status === "canceled";

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1>Pack &amp; charge</h1>
        <Link href="/" className="link-underline">
          Home
        </Link>
      </div>
      <div className={styles.card}>
        <p className={styles.meta}>
          {`Status: ${order.status}\nTotal: ${total}\nBuyer: ${order.buyer_name || "—"}\nEmail: ${order.buyer_email || "—"}\nPhone: ${order.buyer_phone || "—"}\n\nItems:\n${linesLabel}\n\nShip / collect:\n${order.shipping_text || "—"}`}
        </p>
        {canceled ? (
          <p className={styles.hint}>
            This authorisation was canceled. Stock has been released if it was
            still held.
          </p>
        ) : alreadyCaptured ? (
          <p className={styles.hint}>Payment already captured for this order.</p>
        ) : (
          <>
            <p className={styles.hint}>
              Pack the work, then charge the card. If you wait too long (about 7
              days from checkout), the hold expires and the sale is canceled —
              or the site will auto-charge around day 6 as a safety net.
            </p>
            <CaptureButton
              paymentIntentId={paymentIntentId}
              token={actionToken}
            />
          </>
        )}
      </div>
    </div>
  );
}
