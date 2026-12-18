import nodemailer from "nodemailer";
import { ARTIST } from "@/data/catalog";

export function getSmtpTransport() {
  const smtpUser = process.env.ZOHO_SMTP_USER?.trim() || ARTIST.email;
  const smtpPass = process.env.ZOHO_SMTP_PASS?.trim();
  const smtpHost = process.env.ZOHO_SMTP_HOST?.trim() || "smtppro.zoho.eu";
  if (!smtpPass) return null;

  return {
    smtpUser,
    transporter: nodemailer.createTransport({
      host: smtpHost,
      port: 465,
      secure: true,
      auth: { user: smtpUser, pass: smtpPass },
    }),
  };
}

export function studioFromAddress(smtpUser: string): string {
  return `"${ARTIST.brandMark.replace(/\s+/g, "")} Studio" <${smtpUser}>`;
}
