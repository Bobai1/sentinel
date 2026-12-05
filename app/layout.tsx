import type { Metadata, Viewport } from "next";
import { SiteShell } from "@/components/perseus/site-shell";
import { SITE } from "@/lib/perseus/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Perseus — Blockchain security for systems that hold value",
    template: "%s",
  },
  description:
    "Perseus is a blockchain security and consulting firm. Smart contract audits, security reviews and penetration testing of web3 and web2 systems, incident response, and ongoing monitoring.",
  applicationName: "Perseus",
  openGraph: {
    type: "website",
    locale: "en_US",
    siteName: "Perseus",
    images: [{ url: "/og.png", alt: "Perseus" }],
  },
  twitter: {
    card: "summary_large_image",
    site: SITE.twitterHandle,
    images: ["/og.png"],
  },
  icons: {
    icon: [
      { url: "/favicon.svg", type: "image/svg+xml" },
      { url: "/favicon-32.png", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png",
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
        <SiteShell>{children}</SiteShell>
      </body>
    </html>
  );
}
