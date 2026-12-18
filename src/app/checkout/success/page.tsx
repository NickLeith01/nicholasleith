import Link from "next/link";
import { headers } from "next/headers";
import { ClearCartOnSuccess } from "@/components/ClearCartOnSuccess";
import { fulfillPaidSession } from "@/lib/fulfill-checkout";
import { clientKeyFromHeaders, rateLimit } from "@/lib/rate-limit";
import styles from "../checkout.module.css";

export const dynamic = "force-dynamic";

type Props = {
  searchParams: Promise<{ session_id?: string }>;
};

function isStripeCheckoutSessionId(value: string): boolean {
  return (
    (value.startsWith("cs_test_") || value.startsWith("cs_live_")) &&
    value.length >= 20 &&
    value.length <= 200 &&
    /^[a-zA-Z0-9_]+$/.test(value)
  );
}

export default async function CheckoutSuccessPage({ searchParams }: Props) {
  const { session_id: sessionId } = await searchParams;
  if (sessionId && isStripeCheckoutSessionId(sessionId)) {
    const headerStore = await headers();
    const limited = await rateLimit(
      `success-fulfill:${clientKeyFromHeaders(headerStore)}`,
      { limit: 10, windowMs: 60_000 },
    );
    if (limited.ok) {
      try {
        await fulfillPaidSession(sessionId);
      } catch {
        console.error("Could not sync inventory after checkout");
      }
    }
  }

  return (
    <div className={styles.page}>
      <ClearCartOnSuccess />
      <div className={styles.head}>
        <h1>Thank you</h1>
        <Link href="/" className="link-underline">
          Continue shopping
        </Link>
      </div>
      <p className={styles.hint}>
        Order confirmed. Your card has been authorised and will be charged when
        your order is packed for shipping (or within about 7 days). You’ll get a
        confirmation email from the studio. Enquiries:{" "}
        <a className="link-underline" href="mailto:hello@nicholasleith.com">
          hello@nicholasleith.com
        </a>
        .
      </p>
    </div>
  );
}
