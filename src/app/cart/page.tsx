"use client";

import Link from "next/link";
import { formatGBP, isAllowedCartImage } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import styles from "./cart.module.css";

export default function CartPage() {
  const { lines, removeLine, updateQuantity, subtotalGBP, lineKey, itemCount } =
    useCart();

  return (
    <div className={styles.page}>
      <div className={styles.head}>
        <h1>Your cart</h1>
        <Link href="/" className="link-underline">
          Continue shopping
        </Link>
      </div>

      {itemCount === 0 ? (
        <p>
          Your cart is empty. <Link href="/originals">Browse originals</Link> or{" "}
          <Link href="/prints">prints</Link>.
        </p>
      ) : (
        <>
          <div className={styles.tableHead}>
            <span>Item</span>
            <span>Quantity</span>
            <span>Total</span>
          </div>
          <ul className={styles.list}>
            {lines.map((line) => {
              const key = lineKey(line);
              const img = isAllowedCartImage(line.image) ? line.image : "/art/hero-still.jpg";
              return (
                <li key={key} className={styles.row}>
                  <div className={styles.item}>
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={img} alt="" />
                    <div>
                      <div>{line.title}</div>
                      {line.optionLabel && (
                        <div className={styles.meta}>{line.optionLabel}</div>
                      )}
                    </div>
                  </div>
                  <div className={styles.qty}>
                    {line.kind === "print" ? (
                      <div className={styles.qtyControl}>
                        <button
                          type="button"
                          onClick={() => updateQuantity(key, line.quantity - 1)}
                        >
                          −
                        </button>
                        <span>{line.quantity}</span>
                        <button
                          type="button"
                          onClick={() => updateQuantity(key, line.quantity + 1)}
                        >
                          +
                        </button>
                      </div>
                    ) : (
                      <span>1</span>
                    )}
                    <button
                      type="button"
                      className={styles.trash}
                      onClick={() => removeLine(key)}
                      aria-label="Remove"
                    >
                      🗑
                    </button>
                  </div>
                  <div className={styles.total}>
                    {formatGBP(line.unitPriceGBP * line.quantity)}
                  </div>
                </li>
              );
            })}
          </ul>

          <div className={styles.summary}>
            <label className={styles.notes}>
              Order special instructions
              <textarea rows={5} placeholder="" />
            </label>
            <div className={styles.checkoutCol}>
              <div className={styles.subtotal}>
                <span>Total excl shipping</span>
                <strong>{formatGBP(subtotalGBP)}</strong>
              </div>
              <p className={styles.hint}>
                Taxes, discounts and{" "}
                <span className="link-underline">shipping</span> calculated at
                checkout.
              </p>
              <Link href="/checkout" className="btn btn-block">
                Checkout
              </Link>
              <div className={styles.express}>
                <button type="button" className={styles.shop}>
                  shop
                </button>
                <button type="button" className={styles.paypal}>
                  PayPal
                </button>
                <button type="button" className={styles.gpay}>
                  G Pay
                </button>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
