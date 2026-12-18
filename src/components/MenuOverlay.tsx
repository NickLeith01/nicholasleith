"use client";

import Link from "next/link";
import { useEffect } from "react";
import styles from "./MenuOverlay.module.css";

const MAIN_LINKS = [
  { href: "/prints", label: "Prints and Editions" },
  { href: "/#about", label: "About" },
  { href: "/#contact", label: "Contact" },
];

const ORIGINAL_LINKS = [
  { href: "/originals/landscapes", label: "Landscapes" },
  { href: "/originals/still-life", label: "Still Life" },
  { href: "/originals/squiggles", label: "Squiggles" },
];

export type MenuPanel = "main" | "originals";

export function MenuOverlay({
  open,
  panel,
  onPanelChange,
  onClose,
}: {
  open: boolean;
  panel: MenuPanel;
  onPanelChange: (panel: MenuPanel) => void;
  onClose: () => void;
}) {
  useEffect(() => {
    if (!open) {
      // Reset after the close animation so the next open starts on main
      const t = window.setTimeout(() => onPanelChange("main"), 400);
      return () => window.clearTimeout(t);
    }
  }, [open, onPanelChange]);

  return (
    <>
      <div
        className={`${styles.backdrop} ${open ? styles.backdropOpen : ""}`}
        onClick={onClose}
        aria-hidden
      />
      <aside
        id="site-menu"
        className={`${styles.panel} ${open ? styles.panelOpen : ""}`}
        aria-hidden={!open}
      >
        <div
          className={`${styles.slider} ${panel === "originals" ? styles.sliderOriginals : ""}`}
        >
          <div className={styles.pane} aria-hidden={panel !== "main"}>
            <ul className={styles.nav}>
              <li>
                <button
                  type="button"
                  className={styles.navBtn}
                  onClick={() => onPanelChange("originals")}
                >
                  Originals
                </button>
              </li>
              {MAIN_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={onClose}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className={styles.pane} aria-hidden={panel !== "originals"}>
            <ul className={styles.nav}>
              {ORIGINAL_LINKS.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} onClick={onClose}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </aside>
    </>
  );
}
