"use client";

import { useEffect } from "react";

/**
 * Recover from stale browser caches after publishes:
 * 1) ChunkLoadError / missing dynamic imports
 * 2) HTML that references old CSS (unstyled shell — purple logo, giant bag icon)
 */
export function ChunkErrorReload() {
  useEffect(() => {
    const reloadOnce = (key: string) => {
      if (sessionStorage.getItem(key)) return;
      sessionStorage.setItem(key, "1");
      const url = new URL(window.location.href);
      url.searchParams.set("_r", String(Date.now()));
      window.location.replace(url.toString());
    };

    const maybeChunkReload = (reason: unknown) => {
      const message =
        reason instanceof Error
          ? reason.message
          : typeof reason === "string"
            ? reason
            : "";
      if (
        !/Loading chunk [\w-]+ failed/i.test(message) &&
        !/ChunkLoadError/i.test(message) &&
        !/Failed to fetch dynamically imported module/i.test(message)
      ) {
        return;
      }
      reloadOnce("nl-chunk-reload");
    };

    const onRejection = (event: PromiseRejectionEvent) => {
      maybeChunkReload(event.reason);
    };
    const onError = (event: ErrorEvent) => {
      maybeChunkReload(event.error ?? event.message);
    };

    window.addEventListener("unhandledrejection", onRejection);
    window.addEventListener("error", onError);

    // Detect missing stylesheets (stale HTML → 404 CSS)
    const timer = window.setTimeout(() => {
      const header = document.querySelector("header");
      if (!header) return;
      const position = getComputedStyle(header).position;
      if (position === "sticky" || position === "fixed") return;
      reloadOnce("nl-css-reload");
    }, 1200);

    return () => {
      window.removeEventListener("unhandledrejection", onRejection);
      window.removeEventListener("error", onError);
      window.clearTimeout(timer);
    };
  }, []);

  return null;
}
