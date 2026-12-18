import Stripe from "stripe";

export function getStripe() {
  const key = process.env.STRIPE_SECRET_KEY?.trim();
  if (!key) return null;
  return new Stripe(key, {
    apiVersion: "2025-02-24.acacia",
    typescript: true,
  });
}

/**
 * Public site origin for Stripe return URLs and product image links.
 * Uses SITE_URL only — never the request Origin (which a caller can spoof).
 */
export function getSiteOrigin(): string | null {
  const site = process.env.SITE_URL?.trim();
  if (!site) return null;
  try {
    const url = new URL(site);
    if (url.protocol !== "https:" && url.hostname !== "localhost" && url.hostname !== "127.0.0.1") {
      return null;
    }
    return url.origin;
  } catch {
    return null;
  }
}

/** True when the request looks like a same-site browser call to this app. */
export function isTrustedCheckoutRequest(request: Request, siteOrigin: string): boolean {
  const secFetchSite = request.headers.get("sec-fetch-site")?.toLowerCase();
  if (secFetchSite === "cross-site" || secFetchSite === "same-site") {
    return false;
  }

  const origin = request.headers.get("origin")?.trim();
  if (origin) {
    try {
      if (new URL(origin).origin !== siteOrigin) return false;
    } catch {
      return false;
    }
  } else if (secFetchSite && secFetchSite !== "same-origin" && secFetchSite !== "none") {
    return false;
  } else if (!secFetchSite) {
    // No Origin and no Sec-Fetch-Site: reject (typical non-browser clients).
    return false;
  }

  return secFetchSite === "same-origin" || secFetchSite === "none" || Boolean(origin);
}
