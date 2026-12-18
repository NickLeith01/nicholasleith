"use client";

import { useState } from "react";
import styles from "./pack.module.css";

type Props = {
  paymentIntentId: string;
  token: string;
};

export function CaptureButton({ paymentIntentId, token }: Props) {
  const [busy, setBusy] = useState(false);
  const [done, setDone] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function onCapture() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch("/api/studio/capture", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ paymentIntentId, token }),
      });
      const data = (await res.json()) as { ok?: boolean; message?: string };
      if (!res.ok || !data.ok) {
        setError(data.message || "Could not capture payment.");
        setBusy(false);
        return;
      }
      setDone(true);
    } catch {
      setError("Could not capture payment.");
    }
    setBusy(false);
  }

  if (done) {
    return (
      <p className={styles.hint}>
        Payment captured. The buyer has been emailed that packing has started.
      </p>
    );
  }

  return (
    <div className={styles.actions}>
      <button
        type="button"
        className="btn"
        disabled={busy}
        onClick={() => void onCapture()}
      >
        {busy ? "Charging…" : "Charge card — packing now"}
      </button>
      {error ? <p className={styles.error}>{error}</p> : null}
    </div>
  );
}
