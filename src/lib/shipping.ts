export type ShippingTier = "small" | "medium" | "oversized";
export type ShippingZone = "UK" | "EU" | "NA" | "ROW";

export type ShippingCartItem = {
  tier: ShippingTier;
  quantity: number;
  title?: string;
};

export type ShippingResult =
  | { cost: 0; status: "FREE"; label: string; zone: ShippingZone }
  | { cost: number; status: "FLAT"; label: string; zone: ShippingZone }
  | {
      cost: null;
      status: "QUOTE_REQUIRED";
      label: string;
      zone: ShippingZone;
    };

export const SHIPPING_RATES: Record<
  ShippingTier,
  Record<ShippingZone, number | "QUOTE_REQUIRED">
> = {
  small: { UK: 0, EU: 50, NA: 80, ROW: 95 },
  medium: { UK: 0, EU: 85, NA: 120, ROW: 140 },
  oversized: {
    UK: 0,
    EU: "QUOTE_REQUIRED",
    NA: "QUOTE_REQUIRED",
    ROW: "QUOTE_REQUIRED",
  },
};

const EU_COUNTRIES = new Set([
  "AT",
  "BE",
  "BG",
  "HR",
  "CY",
  "CZ",
  "DK",
  "EE",
  "FI",
  "FR",
  "DE",
  "GR",
  "HU",
  "IE",
  "IT",
  "LV",
  "LT",
  "LU",
  "MT",
  "NL",
  "PL",
  "PT",
  "RO",
  "SK",
  "SI",
  "ES",
  "SE",
]);

/** Countries offered in the checkout destination list. */
export const SHIPPING_COUNTRIES = [
  "GB",
  "IE",
  "FR",
  "DE",
  "NL",
  "BE",
  "ES",
  "IT",
  "PT",
  "AT",
  "SE",
  "DK",
  "US",
  "CA",
  "AU",
  "NZ",
  "JP",
  "SG",
  "AE",
  "CH",
  "NO",
] as const;

export function getShippingZone(countryCode: string): ShippingZone {
  const code = countryCode.toUpperCase();
  if (code === "GB") return "UK";
  if (code === "US" || code === "CA") return "NA";
  if (EU_COUNTRIES.has(code)) return "EU";
  return "ROW";
}

/** Product-page shipping lines (each line is its own paragraph). */
export function getOriginalShippingLines(tier: ShippingTier): string[] {
  if (tier === "oversized") {
    return [
      "Shipping: Free insured UK delivery.",
      "Due to the size of this piece, international shipping is quoted individually—please get in touch with your destination postcode for a tailored courier quote.",
    ];
  }
  return [
    "Shipping: Free insured UK delivery.",
    "Tracked & insured international shipping calculated at checkout",
    "(EU £50–£85, US/Canada £80–£120, Rest of World £95–£140).",
  ];
}

export const PICKUP_COPY =
  "Pickup available in London, UK (option at checkout).";

/** Checkout / shipping policy note for international orders. */
export const INTERNATIONAL_SHIPPING_POLICY =
  "All artworks are professionally packed and shipped via tracked, fully insured courier. International buyers are responsible for any local customs duties, import taxes, or clearance fees upon delivery.";

export function calculateShipping(
  items: ShippingCartItem[],
  countryCode: string,
): ShippingResult {
  const zone = getShippingZone(countryCode);

  if (zone === "UK") {
    return {
      cost: 0,
      status: "FREE",
      label: "Free Insured UK Delivery",
      zone,
    };
  }

  const expanded: { tier: ShippingTier; rate: number | "QUOTE_REQUIRED" }[] =
    [];

  for (const item of items) {
    const qty = Math.max(1, Math.min(20, item.quantity || 1));
    const rate = SHIPPING_RATES[item.tier][zone];
    for (let i = 0; i < qty; i += 1) {
      expanded.push({ tier: item.tier, rate });
    }
  }

  if (expanded.length === 0) {
    return {
      cost: 0,
      status: "FREE",
      label: "Free Insured UK Delivery",
      zone: "UK",
    };
  }

  if (expanded.some((entry) => entry.rate === "QUOTE_REQUIRED")) {
    return {
      cost: null,
      status: "QUOTE_REQUIRED",
      label: "Custom Quote Required",
      zone,
    };
  }

  const numeric = expanded.map((entry) => entry.rate as number);
  numeric.sort((a, b) => b - a);
  const cost = numeric.reduce(
    (total, rate, index) => total + (index === 0 ? rate : rate * 0.5),
    0,
  );

  return {
    cost,
    status: "FLAT",
    label: `Insured international shipping (${zone})`,
    zone,
  };
}
