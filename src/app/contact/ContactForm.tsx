"use client";

import { useState, type FormEvent } from "react";

type Status = "idle" | "sending" | "sent" | "error";

export function ContactForm() {
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState<string | null>(null);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (status === "sending") return;

    const form = e.currentTarget;
    const data = new FormData(form);

    setStatus("sending");
    setError(null);

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: String(data.get("name") ?? ""),
          email: String(data.get("email") ?? ""),
          message: String(data.get("message") ?? ""),
          company: String(data.get("company") ?? ""),
        }),
      });
      const json = (await res.json().catch(() => null)) as {
        ok?: boolean;
        message?: string;
      } | null;

      if (!res.ok || !json?.ok) {
        setStatus("error");
        setError(
          json?.message ??
            "Could not send your message. Please email hello@nicholasleith.com.",
        );
        return;
      }

      setStatus("sent");
      form.reset();
    } catch {
      setStatus("error");
      setError(
        "Could not send your message. Please email hello@nicholasleith.com.",
      );
    }
  }

  return (
    <form
      onSubmit={onSubmit}
      style={{ display: "grid", gap: "0.9rem" }}
      noValidate={false}
    >
      <h3 style={{ fontSize: "1rem", fontWeight: 600, margin: 0 }}>
        Contact the studio
      </h3>
      <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.85rem" }}>
        Name
        <input
          name="name"
          required
          autoComplete="name"
          disabled={status === "sending"}
          style={{
            border: 0,
            borderBottom: "var(--keyline)",
            padding: "0.55rem 0",
            background: "transparent",
          }}
        />
      </label>
      <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.85rem" }}>
        Email
        <input
          name="email"
          type="email"
          required
          autoComplete="email"
          disabled={status === "sending"}
          style={{
            border: 0,
            borderBottom: "var(--keyline)",
            padding: "0.55rem 0",
            background: "transparent",
          }}
        />
      </label>
      {/* Honeypot — hidden from people, visible to many bots */}
      <label
        aria-hidden="true"
        style={{
          position: "absolute",
          left: "-10000px",
          top: "auto",
          width: 1,
          height: 1,
          overflow: "hidden",
        }}
      >
        Company
        <input name="company" tabIndex={-1} autoComplete="off" />
      </label>
      <label style={{ display: "grid", gap: "0.35rem", fontSize: "0.85rem" }}>
        Message
        <textarea
          name="message"
          rows={3}
          required
          disabled={status === "sending"}
          style={{
            border: 0,
            borderBottom: "var(--keyline)",
            padding: "0.55rem 0",
            background: "transparent",
            resize: "vertical",
          }}
        />
      </label>
      <button
        type="submit"
        className="btn"
        style={{ width: "fit-content" }}
        disabled={status === "sending"}
      >
        {status === "sending" ? "Sending…" : "Send message"}
      </button>
      {status === "sent" && (
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", margin: 0 }}>
          Thanks — your message is on its way to the studio.
        </p>
      )}
      {status === "error" && error && (
        <p style={{ fontSize: "0.85rem", color: "var(--muted)", margin: 0 }}>
          {error}
        </p>
      )}
    </form>
  );
}
