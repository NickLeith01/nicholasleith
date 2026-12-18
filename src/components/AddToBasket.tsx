"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import type { OriginalProduct, PrintProduct } from "@/data/catalog";
import { formatGBP } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import styles from "./AddToBasket.module.css";

type Props =
  | { kind: "original"; product: OriginalProduct }
  | { kind: "print"; product: PrintProduct };

export function AddToBasket(props: Props) {
  const { addLine } = useCart();
  const [open, setOpen] = useState(false);
  const [sizeId, setSizeId] = useState(
    props.kind === "print" ? props.product.sizes[0]?.id ?? "" : "",
  );
  const [qty, setQty] = useState(1);

  const selectedSize = useMemo(() => {
    if (props.kind !== "print") return null;
    return props.product.sizes.find((s) => s.id === sizeId) ?? props.product.sizes[0];
  }, [props, sizeId]);

  const maxQty =
    props.kind === "print"
      ? Math.max(
          1,
          Math.min(
            20,
            props.product.editionSize - (props.product.soldCount ?? 0),
          ),
        )
      : 1;

  if (props.product.sold) {
    return <div className={styles.sold}>Sold</div>;
  }

  const price =
    props.kind === "original"
      ? props.product.priceGBP
      : selectedSize?.priceGBP ?? 0;

  function onAdd() {
    if (props.kind === "original") {
      addLine({
        productSlug: props.product.slug,
        title: `${props.product.title}, ${props.product.year}`,
        image: props.product.image,
        unitPriceGBP: props.product.priceGBP,
        kind: "original",
      });
    } else {
      if (!selectedSize) return;
      addLine({
        productSlug: props.product.slug,
        title: `${props.product.title}, ${props.product.year}`,
        image: props.product.image,
        unitPriceGBP: selectedSize.priceGBP,
        kind: "print",
        optionId: selectedSize.id,
        optionLabel: selectedSize.label,
        quantity: Math.min(qty, maxQty),
      });
    }
    setOpen(true);
  }

  return (
    <>
      <div className={styles.wrap}>
        {props.kind === "print" && (
          <>
            <label>
              <span className="sr-only">Select size</span>
              <select
                className={styles.select}
                value={sizeId}
                onChange={(e) => setSizeId(e.target.value)}
              >
                <option value="" disabled>
                  Select Size
                </option>
                {props.product.sizes.map((s) => (
                  <option key={s.id} value={s.id}>
                    {s.label} — {formatGBP(s.priceGBP)}
                  </option>
                ))}
              </select>
            </label>
            <div className={styles.qtyRow}>
              <div className={styles.qtyControl}>
                <button type="button" onClick={() => setQty((q) => Math.max(1, q - 1))}>
                  −
                </button>
                <span>{qty}</span>
                <button
                  type="button"
                  onClick={() => setQty((q) => Math.min(maxQty, q + 1))}
                >
                  +
                </button>
              </div>
            </div>
          </>
        )}
        <p className={styles.price}>{formatGBP(price)}</p>
        <p className={styles.note}>Shipping calculated at checkout.</p>
        <button type="button" className="btn btn-block" onClick={onAdd}>
          Add to basket
        </button>
      </div>

      {open && (
        <>
          <div className={styles.modalBackdrop} onClick={() => setOpen(false)} />
          <div className={styles.modal} role="dialog" aria-label="Item added to cart">
            <div className={styles.modalHead}>
              <span>✓ Item added to your cart.</span>
              <button type="button" onClick={() => setOpen(false)} aria-label="Close">
                ×
              </button>
            </div>
            <div className={styles.modalItem}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={props.kind === "original" ? props.product.image : props.product.image}
                alt=""
              />
              <div>
                {props.kind === "original"
                  ? `${props.product.title}, ${props.product.year}`
                  : `${props.product.title}, ${props.product.year}`}
              </div>
            </div>
            <div className={styles.modalActions}>
              <Link href="/cart" className="btn btn-ghost btn-block">
                View cart
              </Link>
              <Link href="/checkout" className="btn btn-block">
                Checkout
              </Link>
            </div>
            <Link href="/" className={styles.continue} onClick={() => setOpen(false)}>
              Continue shopping
            </Link>
          </div>
        </>
      )}
    </>
  );
}
