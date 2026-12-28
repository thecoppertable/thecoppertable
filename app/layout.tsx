import type { Metadata, Viewport } from "next";
import localFont from "next/font/local";
import { Cormorant_Garamond, Inter } from "next/font/google";
import { GoogleAnalytics } from "@next/third-parties/google";
import { Footer } from "@/components/layout/Footer";
import { Header } from "@/components/layout/Header";
import { site } from "@/lib/utils";
import { SmoothScroll } from "@/components/ui/SmoothScroll";
import "./globals.css";

/* Main brand font: Troboso (tall, condensed, capitals only).
   Put the font file in app/fonts/ and make the name below match it exactly
   (e.g. Troboso.otf, Troboso-Regular.ttf or Troboso.woff2). */
const troboso = localFont({
  src: "./font/TROBOSO.ttf",
  variable: "--font-troboso",
  display: "swap",
});

/* Accent font: h3, dish names, taglines */
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

/* Body font: paragraphs, buttons, prices */
const inter = Inter({ subsets: ["latin"], variable: "--font-inter", display: "swap" });

export const metadata: Metadata = {
  metadataBase: new URL(site.url),
  title: {
    default: `${site.name} | French & Italian Bistro in the UAE`,
    template: `%s | ${site.name}`,
  },
  description: site.description,
  openGraph: { type: "website", siteName: site.name, locale: "en_AE" },
  robots: { index: true, follow: true },
};

export const viewport: Viewport = { themeColor: "#3c3c1f" };

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  const gaId = process.env.NEXT_PUBLIC_GA_ID;

  return (
    <html lang="en" className={`${troboso.variable} ${cormorant.variable} ${inter.variable}`}>
      <body>
        <SmoothScroll />
        <Header />
        <main id="main">{children}</main>
        <Footer />
      </body>
      {gaId && <GoogleAnalytics gaId={gaId} />}
    </html>
  );
}