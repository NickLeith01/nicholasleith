import type { Metadata } from "next";
import { Inter } from "next/font/google";
import { ChunkErrorReload } from "@/components/ChunkErrorReload";
import { SiteChrome } from "@/components/SiteChrome";
import { SiteFooter } from "@/components/SiteFooter";
import { ARTIST } from "@/data/catalog";
import { CartProvider } from "@/lib/cart";
import "./globals.css";

const sans = Inter({
  subsets: ["latin"],
  variable: "--font-sans",
  display: "swap",
});

export const metadata: Metadata = {
  title: {
    default: ARTIST.displayName,
    template: `%s | ${ARTIST.displayName}`,
  },
  description:
    "Nicholas Leith — originals and limited-edition prints. Bold linework and vivid colour.",
};

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="en-GB">
      <body className={sans.variable}>
        <CartProvider>
          <ChunkErrorReload />
          <div className="site-shell">
            <SiteChrome>
              <main className="site-main">{children}</main>
              <SiteFooter />
            </SiteChrome>
          </div>
        </CartProvider>
      </body>
    </html>
  );
}
