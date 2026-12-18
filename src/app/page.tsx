import Link from "next/link";
import { ContactForm } from "@/app/contact/ContactForm";
import { HomeHero } from "@/components/HomeHero";
import { RevealOnScroll } from "@/components/RevealOnScroll";
import { ARTIST } from "@/data/catalog";
import styles from "./home.module.css";

export default function HomePage() {
  return (
    <div className={styles.homePage}>
      <HomeHero />

      <div id="selected" className={styles.sheet}>
        <section className={styles.section}>
          <div className={styles.stickyLabel} data-sticky-label>
            Originals
          </div>
          <Link href="/originals/landscapes" className={styles.split}>
            <div className={styles.copy}>
              <RevealOnScroll variant="text">
                <div className={styles.copyInner}>
                  <h2 className={styles.kicker}>Landscapes</h2>
                  <hr className={styles.rule} />
                </div>
              </RevealOnScroll>
            </div>
            <RevealOnScroll variant="image" className={styles.media}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/home-originals-key.jpg" alt="" />
            </RevealOnScroll>
          </Link>
          <Link href="/originals/still-life" className={styles.split}>
            <div className={styles.copy}>
              <RevealOnScroll variant="text">
                <div className={styles.copyInner}>
                  <h2 className={styles.kicker}>Still Life</h2>
                  <hr className={styles.rule} />
                </div>
              </RevealOnScroll>
            </div>
            <RevealOnScroll variant="image" className={styles.media}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/home-still-life-key.jpg" alt="" />
            </RevealOnScroll>
          </Link>
          <Link href="/originals/squiggles" className={styles.split}>
            <div className={styles.copy}>
              <RevealOnScroll variant="text">
                <div className={styles.copyInner}>
                  <h2 className={styles.kicker}>Squiggles</h2>
                  <hr className={styles.rule} />
                </div>
              </RevealOnScroll>
            </div>
            <RevealOnScroll variant="image" className={styles.media}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/home-squiggles-key-v2.jpg" alt="" />
            </RevealOnScroll>
          </Link>
        </section>

        <section className={styles.section}>
          <div className={styles.stickyLabel} data-sticky-label>
            Prints and Editions
          </div>
          <Link href="/prints" className={styles.split}>
            <div className={styles.copy}>
              <RevealOnScroll variant="text">
                <div className={styles.copyInner}>
                  <h2 className={styles.kicker}>Prints and Editions</h2>
                  <hr className={styles.rule} />
                </div>
              </RevealOnScroll>
            </div>
            <RevealOnScroll variant="image" className={styles.media}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/art/home-prints-key.jpg" alt="" />
            </RevealOnScroll>
          </Link>
        </section>

        <section
          className={`${styles.section} ${styles.aboutSection}`}
          id="about"
        >
          <div className={styles.stickyLabel} data-sticky-label>
            About
          </div>
          <div className={`${styles.split} ${styles.contactSplit}`}>
            <RevealOnScroll variant="image" className={styles.media}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/art/studio-portrait.jpg"
                alt={`${ARTIST.displayName} in the studio`}
              />
            </RevealOnScroll>
            <div className={styles.copy}>
              <RevealOnScroll variant="text">
                <div className={`${styles.copyInner} ${styles.aboutCopyInner}`}>
                  <p className={styles.bio}>{ARTIST.bio}</p>
                  <p className={`${styles.bio} ${styles.bioCta}`}>
                    {ARTIST.bioCta}
                  </p>
                  <hr className={styles.aboutRule} />
                  <div
                    id="contact"
                    className={`${styles.form} ${styles.contactAnchor}`}
                  >
                    <ContactForm />
                  </div>
                </div>
              </RevealOnScroll>
            </div>
          </div>
        </section>
      </div>
    </div>
  );
}
