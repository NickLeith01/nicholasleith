"use client";

import { useCallback, useEffect, useState } from "react";
import { Header } from "./Header";
import { PageTransition } from "./PageTransition";

export function SiteChrome({ children }: { children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = useState(false);

  const setOpen = useCallback((open: boolean) => {
    setMenuOpen(open);
  }, []);

  useEffect(() => {
    document.documentElement.classList.toggle("nav-open", menuOpen);
    document.body.classList.toggle("nav-open", menuOpen);
    return () => {
      document.documentElement.classList.remove("nav-open");
      document.body.classList.remove("nav-open");
    };
  }, [menuOpen]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, []);

  return (
    <>
      <Header menuOpen={menuOpen} onMenuOpenChange={setOpen} />
      <div className={`site-push ${menuOpen ? "pushed" : ""}`}>
        <PageTransition>{children}</PageTransition>
      </div>
    </>
  );
}
