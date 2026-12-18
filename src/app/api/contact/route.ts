import { NextResponse } from "next/server";
import { ARTIST } from "@/data/catalog";
import { getSmtpTransport, studioFromAddress } from "@/lib/mail";
import { clientKeyFromRequest, rateLimit } from "@/lib/rate-limit";
import { getSiteOrigin, isTrustedCheckoutRequest } from "@/lib/stripe";

const CONTACT_RATE = { limit: 5, windowMs: 15 * 60_000 };
const MAX_NAME = 120;
const MAX_EMAIL = 200;
const MAX_MESSAGE = 4000;

type ContactBody = {
  name?: unknown;
  email?: unknown;
  message?: unknown;
  /** Honeypot — bots fill this; humans leave it empty. */
  company?: unknown;
};

function asTrimmedString(value: unknown, max: number): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > max) return null;
  return trimmed;
}

function isPlausibleEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) && !/[\r\n\0<>"]/.test(email);
}

/** Safe token for subject lines — never used inside quoted Reply-To display names. */
function sanitizeSubjectToken(value: string): string {
  return value
    .replace(/[\x00-\x1f\x7f]/g, " ")
    .replace(/[\\"<>]/g, "")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 80);
}

export async function POST(request: Request) {
  const siteOrigin = getSiteOrigin();
  if (!siteOrigin || !isTrustedCheckoutRequest(request, siteOrigin)) {
    return NextResponse.json(
      { ok: false, message: "Invalid request." },
      { status: 403 },
    );
  }

  const limited = await rateLimit(
    `contact:${clientKeyFromRequest(request)}`,
    CONTACT_RATE,
  );
  if (!limited.ok) {
    return NextResponse.json(
      { ok: false, message: "Too many messages. Please try again later." },
      {
        status: 429,
        headers: { "Retry-After": String(limited.retryAfterSec) },
      },
    );
  }

  let body: ContactBody;
  try {
    body = (await request.json()) as ContactBody;
  } catch {
    return NextResponse.json(
      { ok: false, message: "Invalid request." },
      { status: 400 },
    );
  }

  // Silent success for honeypot fills — don't tip off bots.
  if (typeof body.company === "string" && body.company.trim()) {
    return NextResponse.json({ ok: true });
  }

  const name = asTrimmedString(body.name, MAX_NAME);
  const email = asTrimmedString(body.email, MAX_EMAIL);
  const message = asTrimmedString(body.message, MAX_MESSAGE);

  if (!name || !email || !message || !isPlausibleEmail(email)) {
    return NextResponse.json(
      { ok: false, message: "Please fill in name, email, and message." },
      { status: 400 },
    );
  }

  const mail = getSmtpTransport();
  if (!mail) {
    return NextResponse.json(
      {
        ok: false,
        message:
          "Contact email is not configured yet. Please email hello@nicholasleith.com directly.",
      },
      { status: 503 },
    );
  }

  const safeSubjectName = sanitizeSubjectToken(name) || "visitor";

  try {
    await mail.transporter.sendMail({
      from: studioFromAddress(mail.smtpUser),
      to: ARTIST.email,
      // Email only — avoid quoted display-name Reply-To header injection.
      replyTo: email,
      subject: `Studio enquiry from ${safeSubjectName}`,
      text: [
        `Name: ${name}`,
        `Email: ${email}`,
        "",
        message,
      ].join("\n"),
    });
  } catch (err) {
    console.error("contact send failed", err);
    return NextResponse.json(
      {
        ok: false,
        message:
          "Could not send your message. Please email hello@nicholasleith.com instead.",
      },
      { status: 502 },
    );
  }

  return NextResponse.json({ ok: true });
}
