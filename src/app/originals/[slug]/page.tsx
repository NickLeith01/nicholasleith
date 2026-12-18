import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToBasket } from "@/components/AddToBasket";
import { FadeImage } from "@/components/FadeImage";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { getOriginal, originals } from "@/data/catalog";
import { originalsWithInventory } from "@/lib/inventory";
import {
  getOriginalShippingLines,
  INTERNATIONAL_SHIPPING_POLICY,
  PICKUP_COPY,
} from "@/lib/shipping";
import styles from "../../product.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return originals.map((o) => ({ slug: o.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getOriginal(slug);
  return { title: item ? `${item.title}, ${item.year}` : "Original" };
}

export default async function OriginalDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = (await originalsWithInventory()).find((o) => o.slug === slug);
  if (!item) notFound();

  return (
    <>
      <div className="breadcrumb">
        <Link href="/originals">Originals</Link> &gt;{" "}
        <Link href={`/originals/${item.category}`}>
          {item.category === "still-life"
            ? "Still Life"
            : item.category === "squiggles"
              ? "Squiggles"
              : "Landscapes"}
        </Link>{" "}
        &gt; {item.title}
      </div>
      <div className={styles.layout}>
        <div className={styles.gallery}>
          {item.gallery.map((src) => (
            <FadeImage key={src} src={src} alt="" />
          ))}
        </div>
        <div className={styles.info}>
          <RevealOnScroll variant="text">
            <h1 className={styles.title}>
              {item.title}, {item.year}
            </h1>
            <hr className={styles.rule} />
            <div className={styles.meta}>
              <p>{item.dimensions}</p>
              <p>{item.medium}</p>
              {item.details?.length
                ? item.details.map((line) => (
                    <p key={line}>
                      {line.includes(
                        "Please reach out if you would like a quote",
                      ) ? (
                        <>
                          {line.split(
                            "Please reach out if you would like a quote",
                          )[0]}
                          Please{" "}
                          <Link href="/#contact">reach out</Link> if you would
                          like a quote.
                        </>
                      ) : (
                        line
                      )}
                    </p>
                  ))
                : (
                  <>
                    <p>{item.description}</p>
                    {item.framedDimensions && (
                      <p>Framed size: {item.framedDimensions}</p>
                    )}
                    <p>Signed and labelled on reverse</p>
                  </>
                )}
              {item.shippingTier === "oversized" ? (
                <>
                  <p>Shipping: Free insured UK delivery.</p>
                  <p>
                    Due to the size of this piece, international shipping is
                    quoted individually—please{" "}
                    <Link href="/#contact">get in touch</Link> with your
                    destination postcode for a tailored courier quote.
                  </p>
                </>
              ) : (
                getOriginalShippingLines(item.shippingTier).map((line) => (
                  <p key={line}>{line}</p>
                ))
              )}
              <p>{PICKUP_COPY}</p>
              <p>{INTERNATIONAL_SHIPPING_POLICY}</p>
            </div>
            <AddToBasket kind="original" product={item} />
            <button type="button" className={styles.share}>
              ↗ Share
            </button>
          </RevealOnScroll>
        </div>
      </div>
    </>
  );
}
