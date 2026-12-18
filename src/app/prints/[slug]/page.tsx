import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { AddToBasket } from "@/components/AddToBasket";
import { FadeImage } from "@/components/FadeImage";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { getPrint, prints } from "@/data/catalog";
import { printsWithInventory } from "@/lib/inventory";
import styles from "../../product.module.css";

type Props = { params: Promise<{ slug: string }> };

export const dynamic = "force-dynamic";

export async function generateStaticParams() {
  return prints.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { slug } = await params;
  const item = getPrint(slug);
  return { title: item ? `${item.title}, ${item.year}` : "Print" };
}

export default async function PrintDetailPage({ params }: Props) {
  const { slug } = await params;
  const item = (await printsWithInventory()).find((p) => p.slug === slug);
  if (!item) notFound();

  return (
    <>
      <div className="breadcrumb">
        <Link href="/prints">Prints and Editions</Link> &gt; {item.title}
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
              <p>{item.medium}</p>
              <p>{item.paper}</p>
              <p>All prints signed and numbered</p>
              <p>Edition of {item.editionSize}</p>
              <p>
                Sizes available: {item.sizes.map((s) => s.label).join(" / ")}
              </p>
              <p>
                Want a different size or framed floating in oak?{" "}
                <Link href="/#contact" className="link-underline">
                  Drop me an email
                </Link>
              </p>
              <p>Usually ready in 5–7 days.</p>
            </div>
            <AddToBasket kind="print" product={item} />
            <button type="button" className={styles.share}>
              ↗ Share
            </button>
          </RevealOnScroll>
        </div>
      </div>
    </>
  );
}
