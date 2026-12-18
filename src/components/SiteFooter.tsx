import { ARTIST } from "@/data/catalog";
import styles from "./SiteFooter.module.css";

export function SiteFooter() {
  return (
    <footer className={styles.footer}>
      <span>
        © {new Date().getFullYear()} {ARTIST.displayName}
      </span>
    </footer>
  );
}
