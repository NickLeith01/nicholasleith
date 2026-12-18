"use client";

import { useEffect } from "react";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    const message = error?.message ?? "";
    // After rapid deploys, browsers can hold a mix of old/new JS chunks.
    if (
      /Loading chunk [\w-]+ failed/i.test(message) ||
      /ChunkLoadError/i.test(message) ||
      /Failed to fetch dynamically imported module/i.test(message)
    ) {
      const key = "nl-chunk-reload";
      const last = Number(sessionStorage.getItem(key) || 0);
      if (Date.now() - last > 15_000) {
        sessionStorage.setItem(key, String(Date.now()));
        window.location.reload();
      }
    }
  }, [error]);

  return (
    <div
      style={{
        minHeight: "50vh",
        display: "grid",
        placeItems: "center",
        padding: "2rem",
        textAlign: "center",
        fontFamily: "Inter, Helvetica, Arial, sans-serif",
      }}
    >
      <div>
        <p style={{ marginBottom: "1rem" }}>Something went wrong loading this page.</p>
        <button
          type="button"
          onClick={() => reset()}
          style={{
            appearance: "none",
            border: "1px solid #111",
            background: "#111",
            color: "#fff",
            padding: "0.7rem 1.2rem",
            cursor: "pointer",
          }}
        >
          Try again
        </button>
      </div>
    </div>
  );
}
