"use client";

import { usePathname, useRouter } from "next/navigation";
import {
  useEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import styles from "./PageTransition.module.css";

const VEIL_MS = 360;
const READY_TIMEOUT_MS = 1600;

function waitForHeroes(root: HTMLElement | null) {
  if (!root) return Promise.resolve();

  const heroes = Array.from(
    root.querySelectorAll<HTMLImageElement | HTMLVideoElement>(
      "[data-page-hero]",
    ),
  );

  if (!heroes.length) return Promise.resolve();

  return Promise.all(
    heroes.map((node) => {
      if (node instanceof HTMLImageElement) {
        if (node.complete && node.naturalWidth > 0) return Promise.resolve();
        return new Promise<void>((resolve) => {
          const done = () => resolve();
          node.addEventListener("load", done, { once: true });
          node.addEventListener("error", done, { once: true });
        });
      }

      if (node.readyState >= 1) return Promise.resolve();
      return new Promise<void>((resolve) => {
        const done = () => resolve();
        node.addEventListener("loadeddata", done, { once: true });
        node.addEventListener("error", done, { once: true });
      });
    }),
  ).then(() => undefined);
}

function nextFrame() {
  return new Promise<void>((resolve) => {
    requestAnimationFrame(() => resolve());
  });
}

function scrollPageToTop() {
  window.scrollTo({ top: 0, behavior: "auto" });
  document.querySelector(".site-push")?.scrollTo({ top: 0, behavior: "auto" });
}

function scrollToHash(hash: string) {
  if (!hash || hash === "#") {
    scrollPageToTop();
    return;
  }
  const id = decodeURIComponent(hash.replace(/^#/, ""));
  const el = document.getElementById(id);
  if (el) {
    el.scrollIntoView({ behavior: "auto", block: "start" });
  } else {
    scrollPageToTop();
  }
}

function isModifiedClick(event: MouseEvent) {
  return (
    event.metaKey ||
    event.ctrlKey ||
    event.shiftKey ||
    event.altKey ||
    event.button !== 0
  );
}

export function PageTransition({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const innerRef = useRef<HTMLDivElement>(null);
  const skipPathEffect = useRef(true);
  const navigating = useRef(false);
  // Start off so a failed/slow hydrate cannot leave the page permanently white
  // (header sits outside this wrap — that was the "title bar only" blank state).
  const [veilOn, setVeilOn] = useState(false);
  const [clientReady, setClientReady] = useState(false);

  // First visit: brief white hold until hero is ready, then lift
  useEffect(() => {
    let cancelled = false;
    let readyTimer = 0;

    const boot = async () => {
      setClientReady(true);
      setVeilOn(true);
      await nextFrame();
      await nextFrame();
      if (cancelled) return;
      await Promise.race([
        waitForHeroes(innerRef.current),
        new Promise<void>((resolve) => {
          readyTimer = window.setTimeout(resolve, READY_TIMEOUT_MS);
        }),
      ]);
      if (cancelled) return;
      setVeilOn(false);
    };

    void boot();
    return () => {
      cancelled = true;
      window.clearTimeout(readyTimer);
    };
  }, []);

  // Intercept same-origin link clicks so we fade to white BEFORE the route swaps
  useEffect(() => {
    const onClick = (event: MouseEvent) => {
      if (event.defaultPrevented || isModifiedClick(event)) return;

      const target = event.target;
      if (!(target instanceof Element)) return;

      const anchor = target.closest("a");
      if (!anchor) return;
      if (anchor.target && anchor.target !== "_self") return;
      if (anchor.hasAttribute("download")) return;

      const href = anchor.getAttribute("href");
      if (!href || href.startsWith("#") || href.startsWith("mailto:")) return;

      let url: URL;
      try {
        url = new URL(href, window.location.href);
      } catch {
        return;
      }

      if (url.origin !== window.location.origin) return;

      // Same page, different (or same) hash — scroll without a route veil
      if (
        url.pathname === window.location.pathname &&
        url.search === window.location.search &&
        url.hash
      ) {
        event.preventDefault();
        scrollToHash(url.hash);
        if (url.hash !== window.location.hash) {
          window.history.pushState(null, "", url.pathname + url.search + url.hash);
        }
        return;
      }

      const next =
        url.pathname + url.search + (url.hash && url.hash !== "#" ? url.hash : "");
      const current =
        window.location.pathname +
        window.location.search +
        (window.location.hash && window.location.hash !== "#"
          ? window.location.hash
          : "");
      if (next === current) return;

      event.preventDefault();
      if (navigating.current) return;
      navigating.current = true;

      setVeilOn(true);
      window.setTimeout(() => {
        router.push(url.pathname + url.search + url.hash);
      }, VEIL_MS);
    };

    document.addEventListener("click", onClick, true);
    return () => document.removeEventListener("click", onClick, true);
  }, [router]);

  // After the route changes under the white veil, wait for the new hero then lift
  useEffect(() => {
    if (skipPathEffect.current) {
      skipPathEffect.current = false;
      return;
    }

    let cancelled = false;
    let readyTimer = 0;

    const reveal = async () => {
      const hash = window.location.hash;
      if (!hash || hash === "#") {
        scrollPageToTop();
      }
      setVeilOn(true);
      await nextFrame();
      await nextFrame();
      if (cancelled) return;

      await Promise.race([
        waitForHeroes(innerRef.current),
        new Promise<void>((resolve) => {
          readyTimer = window.setTimeout(resolve, READY_TIMEOUT_MS);
        }),
      ]);
      if (cancelled) return;

      navigating.current = false;
      setVeilOn(false);
      await nextFrame();
      if (cancelled) return;
      if (hash && hash !== "#") scrollToHash(hash);
    };

    void reveal();
    return () => {
      cancelled = true;
      window.clearTimeout(readyTimer);
    };
  }, [pathname]);

  return (
    <div className={styles.wrap}>
      <div ref={innerRef} className={styles.inner}>
        {children}
      </div>
      <div
        className={`${styles.veil} ${clientReady && veilOn ? styles.veilOn : ""}`}
        aria-hidden
      />
    </div>
  );
}
