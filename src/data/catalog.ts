/**
 * Easy-to-edit catalog for Nicholas Leith.
 * Add / edit artworks and prints here.
 */

import type { ShippingTier } from "@/lib/shipping";

export type { ShippingTier };

export const ARTIST = {
  displayName: "Nicholas Leith",
  /** Short mark for header / hero */
  brandMark: "L E I T H",
  email: "hello@nicholasleith.com",
  location: "United Kingdom",
  bio: "Nicholas Leith is a London-based graphic designer and artist, trained at the Surrey Institute of Art & Design and Goldsmiths. Working across acrylic, spray paint, and print, his work strips landscapes and still lifes back to bold lines and vivid colour.",
  bioCta:
    "Get in touch below for studio enquiries and commissions.",
};

export type PrintSize = {
  id: string;
  label: string;
  priceGBP: number;
};

export type OriginalProduct = {
  slug: string;
  title: string;
  year: number;
  medium: string;
  frame?: string;
  dimensions: string;
  framedDimensions?: string;
  priceGBP: number;
  sold?: boolean;
  shippingTier: ShippingTier;
  description: string;
  /** Extra product-page lines under the medium / size block */
  details?: string[];
  image: string;
  imageHover: string;
  gallery: string[];
  category: "landscapes" | "still-life" | "squiggles";
};

export type PrintProduct = {
  slug: string;
  title: string;
  year: number;
  medium: string;
  paper: string;
  editionSize: number;
  sizes: PrintSize[];
  /** Size line on grid previews, e.g. "A2 / A1" */
  previewSizes?: string;
  description: string;
  image: string;
  imageHover: string;
  gallery: string[];
  /** Runtime: edition exhausted (from inventory). */
  sold?: boolean;
  /** Runtime: how many of the edition have sold. */
  soldCount?: number;
};

const ST_PAULS_IMAGE = "/art/st-pauls-product.jpg";
const ST_PAULS_HOVER = "/art/st-pauls-room.jpg";
const ST_PAULS_GALLERY = [
  "/art/st-pauls-product.jpg",
  "/art/st-pauls-detail.jpg",
  "/art/st-pauls-framed.jpg",
  "/art/st-pauls-room.jpg",
];

const BATTERSEA_I_GALLERY = [
  "/art/battersea-power-i-product.jpg",
  "/art/battersea-power-i-detail.jpg",
  "/art/battersea-power-i-framed.jpg",
  "/art/battersea-power-i-room.jpg",
];

const BATTERSEA_II_GALLERY = [
  "/art/battersea-power-ii-product.jpg",
  "/art/battersea-power-ii-detail.jpg",
  "/art/battersea-power-ii-framed.jpg",
  "/art/battersea-power-ii-room.jpg",
];

const LONDON_SKYLINE_GALLERY = [
  "/art/london-skyline-dusk-product.jpg",
  "/art/london-skyline-dusk-detail.jpg",
  "/art/london-skyline-dusk-framed.jpg",
  "/art/london-skyline-dusk-room.jpg",
];

const NATIONAL_THEATRE_GALLERY = [
  "/art/national-theatre-product.jpg",
  "/art/national-theatre-detail.jpg",
  "/art/national-theatre-framed.jpg",
  "/art/national-theatre-room.jpg",
];

const RIVERSIDE_VILLAGE_GALLERY = [
  "/art/riverside-village-product.jpg",
  "/art/riverside-village-detail.jpg",
  "/art/riverside-village-framed.jpg",
  "/art/riverside-village-room.jpg",
];

const PARK_ENTRANCE_GALLERY = [
  "/art/park-entrance-product.jpg",
  "/art/park-entrance-detail.jpg",
  "/art/park-entrance-framed.jpg",
  "/art/park-entrance-room.jpg",
];

const LAKESIDE_HOUSE_GALLERY = [
  "/art/lakeside-house-product.jpg",
  "/art/lakeside-house-detail.jpg",
  "/art/lakeside-house-framed.jpg",
  "/art/lakeside-house-room.jpg",
];

const MOUNTAIN_STREAM_GALLERY = [
  "/art/mountain-stream-product.jpg",
  "/art/mountain-stream-detail.jpg",
  "/art/mountain-stream-framed.jpg",
  "/art/mountain-stream-room.jpg",
];

const STILL_LIFE_I_GALLERY = [
  "/art/still-life-i-product.jpg",
  "/art/still-life-i-detail.jpg",
  "/art/still-life-i-framed.jpg",
  "/art/still-life-i-room.jpg",
];

const STILL_LIFE_II_GALLERY = [
  "/art/still-life-ii-product.jpg",
  "/art/still-life-ii-detail.jpg",
  "/art/still-life-ii-framed.jpg",
  "/art/still-life-ii-room.jpg",
];

const SQUIGGLES_I_GALLERY = [
  "/art/squiggles-i-product.jpg",
  "/art/squiggles-i-detail.jpg",
  "/art/squiggles-i-framed.jpg",
  "/art/squiggles-i-room.jpg",
];

const SQUIGGLES_II_GALLERY = [
  "/art/squiggles-ii-product.jpg",
  "/art/squiggles-ii-detail.jpg",
  "/art/squiggles-ii-framed.jpg",
  "/art/squiggles-ii-room.jpg",
];

const SQUIGGLES_III_GALLERY = [
  "/art/squiggles-iii-product.jpg",
  "/art/squiggles-iii-detail.jpg",
  "/art/squiggles-iii-framed.jpg",
  "/art/squiggles-iii-room.jpg",
];

const SQUIGGLES_IV_GALLERY = [
  "/art/squiggles-iv-product.jpg",
  "/art/squiggles-iv-detail.jpg",
  "/art/squiggles-iv-framed.jpg",
  "/art/squiggles-iv-room.jpg",
];

const SQUIGGLES_V_GALLERY = [
  "/art/squiggles-v-product.jpg",
  "/art/squiggles-v-detail.jpg",
  "/art/squiggles-v-framed.jpg",
  "/art/squiggles-v-room.jpg",
];

const KELMSCOTT_GALLERY = [
  "/art/kelmscott-product.jpg",
  "/art/kelmscott-detail.jpg",
  "/art/kelmscott-framed.jpg",
  "/art/kelmscott-room.jpg",
];

const BOARD_DETAILS = [
  "Comes hand-signed and includes a Certificate of Authenticity.",
  "Floating oak frame not included. Please reach out if you would like a quote.",
];

const FRUIT_BOWL_DETAILS = [
  "Comes hand-signed and includes a Certificate of Authenticity.",
  "Distressed black frame not included. Please reach out if you would like a quote.",
];

const CANVAS_FRAME_INCLUDED_DETAILS = [
  "Comes hand-signed and includes a Certificate of Authenticity.",
  "Frame included.",
];

const FRAME_INCLUDED_SHIPPING_DETAILS = ["Frame included."];

const PAINTED_FRAME_INCLUDED_DETAILS = [
  "Comes hand-signed and includes a Certificate of Authenticity.",
  "Painted frame included.",
];

export const originals: OriginalProduct[] = [
  {
    slug: "st-pauls",
    title: "Sunrise at St Paul’s",
    year: 2026,
    medium: "Acrylic and spray paint on board",
    dimensions: "460 × 370mm",
    priceGBP: 750,
    shippingTier: "medium",
    description:
      "Acrylic and spray paint on board. Comes hand-signed and includes a Certificate of Authenticity.",
    details: BOARD_DETAILS,
    image: ST_PAULS_IMAGE,
    imageHover: ST_PAULS_HOVER,
    gallery: ST_PAULS_GALLERY,
    category: "landscapes",
  },
  {
    slug: "battersea-power-station-i",
    title: "Battersea Power Station I",
    year: 2026,
    medium: "Acrylic paint on board",
    dimensions: "460 × 370mm",
    priceGBP: 750,
    shippingTier: "medium",
    description:
      "Acrylic paint on board. Comes hand-signed and includes a Certificate of Authenticity.",
    details: BOARD_DETAILS,
    image: BATTERSEA_I_GALLERY[0],
    imageHover: BATTERSEA_I_GALLERY[3],
    gallery: BATTERSEA_I_GALLERY,
    category: "landscapes",
  },
  {
    slug: "battersea-power-station-ii",
    title: "Battersea Power Station II",
    year: 2026,
    medium: "Acrylic paint on board",
    dimensions: "460 × 370mm",
    priceGBP: 750,
    shippingTier: "medium",
    description:
      "Acrylic paint on board. Comes hand-signed and includes a Certificate of Authenticity.",
    details: BOARD_DETAILS,
    image: BATTERSEA_II_GALLERY[0],
    imageHover: BATTERSEA_II_GALLERY[3],
    gallery: BATTERSEA_II_GALLERY,
    category: "landscapes",
  },
  {
    slug: "london-bridge-at-dusk",
    title: "London Bridge at Dusk",
    year: 2026,
    medium: "Acrylic and spray paint on board",
    dimensions: "460 × 370mm",
    priceGBP: 750,
    shippingTier: "medium",
    description:
      "Acrylic and spray paint on board. Comes hand-signed and includes a Certificate of Authenticity.",
    details: BOARD_DETAILS,
    image: LONDON_SKYLINE_GALLERY[0],
    imageHover: LONDON_SKYLINE_GALLERY[3],
    gallery: LONDON_SKYLINE_GALLERY,
    category: "landscapes",
  },
  {
    slug: "southbank",
    title: "Southbank",
    year: 2026,
    medium: "Acrylic and spray paint on board",
    dimensions: "610 × 440mm",
    priceGBP: 1000,
    shippingTier: "medium",
    description:
      "Acrylic and spray paint on board. Comes hand-signed and includes a Certificate of Authenticity.",
    details: BOARD_DETAILS,
    image: NATIONAL_THEATRE_GALLERY[0],
    imageHover: NATIONAL_THEATRE_GALLERY[3],
    gallery: NATIONAL_THEATRE_GALLERY,
    category: "landscapes",
  },
  {
    slug: "arlington-mill",
    title: "Arlington Mill",
    year: 2026,
    medium: "Acrylic and spray paint on stretched canvas",
    frame: "Frame included",
    dimensions: "1180 × 800mm",
    priceGBP: 2000,
    shippingTier: "oversized",
    description:
      "Acrylic and spray paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Frame included.",
    details: CANVAS_FRAME_INCLUDED_DETAILS,
    image: RIVERSIDE_VILLAGE_GALLERY[0],
    imageHover: RIVERSIDE_VILLAGE_GALLERY[3],
    gallery: RIVERSIDE_VILLAGE_GALLERY,
    category: "landscapes",
  },
  {
    slug: "richmond-hill",
    title: "Richmond Hill",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Frame included",
    dimensions: "530 × 430mm",
    priceGBP: 750,
    shippingTier: "medium",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Frame included.",
    details: CANVAS_FRAME_INCLUDED_DETAILS,
    image: PARK_ENTRANCE_GALLERY[0],
    imageHover: PARK_ENTRANCE_GALLERY[3],
    gallery: PARK_ENTRANCE_GALLERY,
    category: "landscapes",
  },
  {
    slug: "lechlade",
    title: "Lechlade",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Frame included",
    dimensions: "530 × 430mm",
    priceGBP: 1250,
    shippingTier: "medium",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Frame included.",
    details: CANVAS_FRAME_INCLUDED_DETAILS,
    image: LAKESIDE_HOUSE_GALLERY[0],
    imageHover: LAKESIDE_HOUSE_GALLERY[3],
    gallery: LAKESIDE_HOUSE_GALLERY,
    category: "landscapes",
  },
  {
    slug: "mountains-in-spring",
    title: "Mountains in spring",
    year: 2025,
    medium: "Oil paint on stretched canvas with sgraffito",
    frame: "Frame included",
    dimensions: "415 × 600mm",
    priceGBP: 1250,
    shippingTier: "medium",
    description:
      "Oil paint on stretched canvas with sgraffito. Frame included.",
    details: FRAME_INCLUDED_SHIPPING_DETAILS,
    image: MOUNTAIN_STREAM_GALLERY[0],
    imageHover: MOUNTAIN_STREAM_GALLERY[3],
    gallery: MOUNTAIN_STREAM_GALLERY,
    category: "landscapes",
  },
  {
    slug: "flowers-in-vase",
    title: "Flowers in Vase",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Painted frame included",
    dimensions: "325 × 325mm",
    priceGBP: 500,
    shippingTier: "small",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Painted frame included.",
    details: PAINTED_FRAME_INCLUDED_DETAILS,
    image: STILL_LIFE_I_GALLERY[0],
    imageHover: STILL_LIFE_I_GALLERY[3],
    gallery: STILL_LIFE_I_GALLERY,
    category: "still-life",
  },
  {
    slug: "fruit-bowl",
    title: "Fruit Bowl",
    year: 2026,
    medium: "Acrylic paint on board with distressed effect",
    dimensions: "460 × 370mm",
    priceGBP: 750,
    shippingTier: "medium",
    description:
      "Acrylic paint on board with distressed effect. Comes hand-signed and includes a Certificate of Authenticity.",
    details: FRUIT_BOWL_DETAILS,
    image: STILL_LIFE_II_GALLERY[0],
    imageHover: STILL_LIFE_II_GALLERY[3],
    gallery: STILL_LIFE_II_GALLERY,
    category: "still-life",
  },
  {
    slug: "bushy-park",
    title: "Bushy Park",
    year: 2026,
    medium: "Oil paint on stretched canvas",
    frame: "Painted frame included",
    dimensions: "325 × 325mm",
    sold: true,
    priceGBP: 400,
    shippingTier: "small",
    description:
      "Oil paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Painted frame included.",
    details: PAINTED_FRAME_INCLUDED_DETAILS,
    image: SQUIGGLES_I_GALLERY[0],
    imageHover: SQUIGGLES_I_GALLERY[3],
    gallery: SQUIGGLES_I_GALLERY,
    category: "squiggles",
  },
  {
    slug: "la-ciotat",
    title: "La Ciotat",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Painted frame included",
    dimensions: "325 × 325mm",
    priceGBP: 400,
    shippingTier: "small",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Painted frame included.",
    details: PAINTED_FRAME_INCLUDED_DETAILS,
    image: SQUIGGLES_II_GALLERY[0],
    imageHover: SQUIGGLES_II_GALLERY[3],
    gallery: SQUIGGLES_II_GALLERY,
    category: "squiggles",
  },
  {
    slug: "pangbourne",
    title: "Pangbourne",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Painted frame included",
    dimensions: "325 × 325mm",
    priceGBP: 400,
    shippingTier: "small",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Painted frame included.",
    details: PAINTED_FRAME_INCLUDED_DETAILS,
    image: SQUIGGLES_III_GALLERY[0],
    imageHover: SQUIGGLES_III_GALLERY[3],
    gallery: SQUIGGLES_III_GALLERY,
    category: "squiggles",
  },
  {
    slug: "bushy-park-church",
    title: "Bushy Park Church",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Frame included",
    dimensions: "325 × 430mm",
    priceGBP: 450,
    shippingTier: "medium",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Frame included.",
    details: CANVAS_FRAME_INCLUDED_DETAILS,
    image: SQUIGGLES_IV_GALLERY[0],
    imageHover: SQUIGGLES_IV_GALLERY[3],
    gallery: SQUIGGLES_IV_GALLERY,
    category: "squiggles",
  },
  {
    slug: "bushy-park-ii",
    title: "Bushy Park II",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Painted frame included",
    dimensions: "430 × 325mm",
    sold: true,
    priceGBP: 600,
    shippingTier: "medium",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Painted frame included.",
    details: PAINTED_FRAME_INCLUDED_DETAILS,
    image: SQUIGGLES_V_GALLERY[0],
    imageHover: SQUIGGLES_V_GALLERY[3],
    gallery: SQUIGGLES_V_GALLERY,
    category: "squiggles",
  },
  {
    slug: "kelmscott",
    title: "Kelmscott",
    year: 2026,
    medium: "Acrylic paint on stretched canvas",
    frame: "Painted frame included",
    dimensions: "325 × 325mm",
    priceGBP: 400,
    shippingTier: "small",
    description:
      "Acrylic paint on stretched canvas. Comes hand-signed and includes a Certificate of Authenticity. Painted frame included.",
    details: PAINTED_FRAME_INCLUDED_DETAILS,
    image: KELMSCOTT_GALLERY[0],
    imageHover: KELMSCOTT_GALLERY[3],
    gallery: KELMSCOTT_GALLERY,
    category: "squiggles",
  },
  {
    slug: "south-of-france",
    title: "South of France",
    year: 2026,
    medium: "Digital print",
    dimensions: "A5 (148 × 210mm)",
    priceGBP: 1,
    shippingTier: "small",
    description: "Digital print on paper. A5.",
    image: "/art/south-of-france-product.jpg",
    imageHover: "/art/south-of-france-product.jpg",
    gallery: ["/art/south-of-france-product.jpg"],
    category: "squiggles",
  },
];

const PRINT_LAKESIDE_COTTAGE_GALLERY = [
  "/art/print-lakeside-cottage-product.jpg",
  "/art/print-lakeside-cottage-detail.jpg",
  "/art/print-lakeside-cottage-framed.jpg",
  "/art/print-lakeside-cottage-room.jpg",
];

const PRINT_BATTERSEA_PINK_GALLERY = [
  "/art/print-battersea-pink-product.jpg",
  "/art/print-battersea-pink-detail.jpg",
  "/art/print-battersea-pink-framed.jpg",
  "/art/print-battersea-pink-room.jpg",
];

const PRINT_BATTERSEA_CYAN_GALLERY = [
  "/art/print-battersea-cyan-product.jpg",
  "/art/print-battersea-cyan-detail.jpg",
  "/art/print-battersea-cyan-framed.jpg",
  "/art/print-battersea-cyan-room.jpg",
];

const PRINT_BATTERSEA_PEACH_GALLERY = [
  "/art/print-battersea-peach-product.jpg",
  "/art/print-battersea-peach-detail.jpg",
  "/art/print-battersea-peach-framed.jpg",
  "/art/print-battersea-peach-room.jpg",
];

const PRINT_BATTERSEA_MONO_GALLERY = [
  "/art/print-battersea-mono-product.jpg",
  "/art/print-battersea-mono-detail.jpg",
  "/art/print-battersea-mono-framed.jpg",
  "/art/print-battersea-mono-room.jpg",
];

const BATTERSEA_PRINT_SIZES: PrintSize[] = [
  { id: "a2", label: "A2", priceGBP: 80 },
  { id: "a1", label: "A1", priceGBP: 130 },
];

const BATTERSEA_PRINT_DESCRIPTION =
  "Giclée print on Hahnemühle German Etching – 310gsm. All prints signed and numbered. Edition of 50. Want a different size or framed floating in oak? Drop me an email. Usually ready in 5–7 days.";

export const prints: PrintProduct[] = [
  {
    slug: "lechlade",
    title: "Lechlade",
    year: 2026,
    medium: "Giclée print",
    paper: "Hahnemühle German Etching – 310gsm",
    editionSize: 50,
    sizes: [
      { id: "750", label: "750 × 450mm", priceGBP: 120 },
      { id: "1500", label: "1500 × 910mm", priceGBP: 350 },
    ],
    previewSizes: "1500 × 910mm / 750 × 450mm",
    description:
      "Giclée print on Hahnemühle German Etching – 310gsm. All prints signed and numbered. Edition of 50. Want a different size or framed floating in oak? Drop me an email. Usually ready in 5–7 days.",
    image: PRINT_LAKESIDE_COTTAGE_GALLERY[0],
    imageHover: PRINT_LAKESIDE_COTTAGE_GALLERY[3],
    gallery: PRINT_LAKESIDE_COTTAGE_GALLERY,
  },
  {
    slug: "battersea-power-pink",
    title: "Battersea Power, Pink",
    year: 2026,
    medium: "Giclée print",
    paper: "Hahnemühle German Etching – 310gsm",
    editionSize: 50,
    sizes: BATTERSEA_PRINT_SIZES,
    previewSizes: "A2 / A1",
    description: BATTERSEA_PRINT_DESCRIPTION,
    image: PRINT_BATTERSEA_PINK_GALLERY[0],
    imageHover: PRINT_BATTERSEA_PINK_GALLERY[3],
    gallery: PRINT_BATTERSEA_PINK_GALLERY,
  },
  {
    slug: "battersea-power-cyan",
    title: "Battersea Power, Cyan",
    year: 2026,
    medium: "Giclée print",
    paper: "Hahnemühle German Etching – 310gsm",
    editionSize: 50,
    sizes: BATTERSEA_PRINT_SIZES,
    previewSizes: "A2 / A1",
    description: BATTERSEA_PRINT_DESCRIPTION,
    image: PRINT_BATTERSEA_CYAN_GALLERY[0],
    imageHover: PRINT_BATTERSEA_CYAN_GALLERY[3],
    gallery: PRINT_BATTERSEA_CYAN_GALLERY,
  },
  {
    slug: "battersea-power-peach",
    title: "Battersea Power, Peach",
    year: 2026,
    medium: "Giclée print",
    paper: "Hahnemühle German Etching – 310gsm",
    editionSize: 50,
    sizes: BATTERSEA_PRINT_SIZES,
    previewSizes: "A2 / A1",
    description: BATTERSEA_PRINT_DESCRIPTION,
    image: PRINT_BATTERSEA_PEACH_GALLERY[0],
    imageHover: PRINT_BATTERSEA_PEACH_GALLERY[3],
    gallery: PRINT_BATTERSEA_PEACH_GALLERY,
  },
  {
    slug: "battersea-power-mono",
    title: "Battersea Power, Mono",
    year: 2026,
    medium: "Giclée print",
    paper: "Hahnemühle German Etching – 310gsm",
    editionSize: 50,
    sizes: BATTERSEA_PRINT_SIZES,
    previewSizes: "A2 / A1",
    description: BATTERSEA_PRINT_DESCRIPTION,
    image: PRINT_BATTERSEA_MONO_GALLERY[0],
    imageHover: PRINT_BATTERSEA_MONO_GALLERY[3],
    gallery: PRINT_BATTERSEA_MONO_GALLERY,
  },
];

export function formatGBP(amount: number) {
  return new Intl.NumberFormat("en-GB", {
    style: "currency",
    currency: "GBP",
    maximumFractionDigits: 0,
  }).format(amount);
}

export function getOriginal(slug: string) {
  return originals.find((o) => o.slug === slug);
}

export function getPrint(slug: string) {
  return prints.find((p) => p.slug === slug);
}

/** Allowed image paths for cart rendering (security). */
export function isAllowedCartImage(src: string) {
  return src.startsWith("/art/") && !src.includes("..");
}

export function resolveOriginalPrice(slug: string) {
  const item = getOriginal(slug);
  if (!item || item.sold) return null;
  return item.priceGBP;
}

export function resolvePrintPrice(slug: string, sizeId?: string) {
  const item = getPrint(slug);
  if (!item || !sizeId) return null;
  const size = item.sizes.find((s) => s.id === sizeId);
  return size?.priceGBP ?? null;
}
