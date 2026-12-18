import type { Metadata } from "next";
import { HoverTile } from "@/components/HoverTile";
import { formatGBP, type OriginalProduct } from "@/data/catalog";
import { originalsWithInventory, printsWithInventory } from "@/lib/inventory";

import styles from "../gallery.module.css";

export const dynamic = "force-dynamic";

export const metadata: Metadata = {
  title: "All artwork",
};

const ORIGINAL_SECTIONS: { id: OriginalProduct["category"]; label: string }[] =
  [
    { id: "landscapes", label: "Landscapes" },
    { id: "still-life", label: "Still Life" },
    { id: "squiggles", label: "Squiggles" },
  ];

export default async function OriginalsIndexPage() {
  const [originals, prints] = await Promise.all([
    originalsWithInventory(),
    printsWithInventory(),
  ]);

  return (
    <>
      {ORIGINAL_SECTIONS.map((section) => {
        const items = originals.filter((item) => item.category === section.id);
        return (
          <section key={section.id} className={styles.section}>
            <div className={styles.stickyLabel} data-sticky-label>
              {section.label}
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
        );
      })}

      <section className={styles.section}>
        <div className={styles.stickyLabel} data-sticky-label>
          Prints and Editions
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
    </>
  );
}
