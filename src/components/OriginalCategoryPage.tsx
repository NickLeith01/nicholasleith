import Link from "next/link";
import { FadeImage } from "@/components/FadeImage";
import { HoverTile } from "@/components/HoverTile";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { formatGBP, type OriginalProduct } from "@/data/catalog";
import { originalsWithInventory } from "@/lib/inventory";
import styles from "@/app/gallery.module.css";

type Props = {
  title: string;
  heroSrc: string;
  category: OriginalProduct["category"];
};

export async function OriginalCategoryPage({ title, heroSrc, category }: Props) {
  const items = (await originalsWithInventory()).filter(
    (item) => item.category === category,
  );

  return (
    /* categoryPage is the sticky containing block (hero + sheet) */
    <div className={styles.categoryPage}>
      <div className={styles.heroPin}>
        <FadeImage src={heroSrc} alt={title} pageHero />
      </div>

      <section className={styles.sheet}>
        <div className={styles.stickyLabel} data-sticky-label>
          {title}
        </div>
        <div className={styles.toolbar}>
          <RevealOnScroll variant="text">
            <Link href="/originals">View all artwork</Link>
          </RevealOnScroll>
        </div>
        {items.length > 0 ? (
          <div className={styles.grid}>
            {items.map((item) => (
              <HoverTile
                key={item.slug}
                href={`/originals/${item.slug}`}
                image={item.image}
                imageHover={item.imageHover}
                title={`${item.title}, ${item.year}`}
                sold={item.sold}
                lines={[
                  item.medium,
                  item.dimensions,
                  formatGBP(item.priceGBP),
                ]}
              />
            ))}
          </div>
        ) : (
          <div className={styles.sectionSpacer} aria-hidden />
        )}
      </section>
    </div>
  );
}
