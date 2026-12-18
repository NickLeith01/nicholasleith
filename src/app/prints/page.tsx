import type { Metadata } from "next";
import Link from "next/link";
import { FadeImage } from "@/components/FadeImage";
import { HoverTile } from "@/components/HoverTile";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { formatGBP } from "@/data/catalog";
import { printsWithInventory } from "@/lib/inventory";
import styles from "../gallery.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = { title: "Prints and Editions" };

export default async function PrintsPage() {
  const prints = await printsWithInventory();

  return (
    <div className={styles.categoryPage}>
      <div className={styles.heroPin}>
        <FadeImage
          src="/art/prints-hero.jpg"
          alt="Prints and Editions"
          pageHero
        />
      </div>

      <section className={styles.sheet}>
        <div className={styles.stickyLabel} data-sticky-label>
          Prints and Editions
        </div>
        <div className={styles.toolbar}>
          <RevealOnScroll variant="text">
            <Link href="/originals">View all artwork</Link>
          </RevealOnScroll>
        </div>
        <div className={styles.grid}>
          {prints.map((item) => {
            const from = Math.min(...item.sizes.map((s) => s.priceGBP));
            return (
              <HoverTile
                key={item.slug}
                href={`/prints/${item.slug}`}
                image={item.image}
                imageHover={item.imageHover}
                title={`${item.title}, ${item.year}`}
                sold={item.sold}
                lines={[
                  item.medium,
                  `Edition of ${item.editionSize}`,
                  item.previewSizes ??
                    item.sizes.map((s) => s.label.split(":")[0]).join(" / "),
                  `From ${formatGBP(from)}`,
                ]}
              />
            );
          })}
        </div>
      </section>
    </div>
  );
}
