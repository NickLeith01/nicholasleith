"use client";

import Link from "next/link";
import { useCallback, useState } from "react";
import { ARTIST } from "@/data/catalog";
import { useCart } from "@/lib/cart";
import { MenuOverlay, type MenuPanel } from "./MenuOverlay";
import styles from "./Header.module.css";

export function Header({
  menuOpen,
  onMenuOpenChange,
}: {
  menuOpen: boolean;
  onMenuOpenChange: (open: boolean) => void;
}) {
  const { itemCount } = useCart();
  const [panel, setPanel] = useState<MenuPanel>("main");

  const handlePanelChange = useCallback((next: MenuPanel) => {
    setPanel(next);
  }, []);

  const handleMenuButton = () => {
    if (!menuOpen) {
      setPanel("main");
      onMenuOpenChange(true);
      return;
    }
    // On the Originals submenu, first X/menu click slides back; second closes
    if (panel === "originals") {
      setPanel("main");
      return;
    }
    onMenuOpenChange(false);
  };

  return (
    <>
      <header className={styles.header}>
        <Link
          href="/"
          className={styles.logo}
          onClick={() => onMenuOpenChange(false)}
        >
          {ARTIST.brandMark}
        </Link>
        <div className={styles.actions}>
          <Link href="/cart" className={styles.basket} aria-label="Basket">
            <svg
              viewBox="0 0 24 24"
              width="20"
              height="20"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.5"
              aria-hidden
            >
              <path d="M6 8h12l-1 12H7L6 8z" />
              <path d="M9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            {itemCount > 0 && <span className={styles.count}>{itemCount}</span>}
          </Link>
          <button
            type="button"
            className={`${styles.menuBtn} ${menuOpen ? styles.menuBtnOpen : ""}`}
            aria-expanded={menuOpen}
            aria-controls="site-menu"
            aria-label={menuOpen ? "Close menu" : "Open menu"}
            onClick={handleMenuButton}
          >
            <span>Menu</span>
            <span className={styles.menuIcon} aria-hidden>
              <span />
              <span />
            </span>
          </button>
        </div>
      </header>
      <MenuOverlay
        open={menuOpen}
        panel={panel}
        onPanelChange={handlePanelChange}
        onClose={() => onMenuOpenChange(false)}
      />
    </>
  );
}
