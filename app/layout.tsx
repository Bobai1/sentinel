import type { Metadata, Viewport } from "next";
import { SiteFooter } from "@/components/perseus/site-footer";
import { SiteHeader } from "@/components/perseus/site-header";
import { SITE } from "@/lib/perseus/content";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: "Perseus — Blockchain security for systems that hold value",
  description:
    "Perseus is a blockchain security and consulting firm. Smart contract audits, security reviews and penetration testing of web3 and web2 systems, incident response, and ongoing monitoring.",
  applicationName: "Perseus",
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
  },
  openGraph: {
    type: "website",
    siteName: "Perseus",
    locale: "en_US",
    images: [{ url: "/og.png", width: 1200, height: 630, alt: "Perseus" }],
  },
  twitter: {
    card: "summary_large_image",
    site: SITE.twitterHandle,
  },
};

export const viewport: Viewport = {
  themeColor: "#080a0e",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <SiteHeader />
        <main id="content">{children}</main>
        <SiteFooter />
      </body>
    </html>
  );
}
