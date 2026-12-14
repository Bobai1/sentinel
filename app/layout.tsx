import type { Metadata, Viewport } from "next";
import Script from "next/script";
import { SiteShell } from "@/components/perseus/site-shell";
import { SITE } from "@/lib/perseus/site";
import "./globals.css";
import "./perseus.css";

const host = "https://perseus.ltd";

const orgLd = {
  "@context": "https://schema.org",
  "@type": "Organization",
  "@id": host + "/#organization",
  name: "Perseus Ltd",
  legalName: "Perseus Ltd",
  url: host + "/",
  logo: host + "/logo.png?v=2",
  description:
    "SaaS security and consulting: security audits, reviews, incident response, and monitoring.",
  email: "security@perseus.ltd",
  sameAs: [
    "https://x.com/PerseusLtdSec",
    "https://www.linkedin.com/company/perseusltd",
    "https://medium.com/@PerseusSecurity",
    "https://www.reddit.com/user/PerseusSecurity",
    "https://www.facebook.com/profile.php?id=61597085260025",
  ],
  contactPoint: {
    "@type": "ContactPoint",
    contactType: "customer support",
    email: "security@perseus.ltd",
    url: host + "/contact",
  },
};

const siteLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  "@id": host + "/#website",
  url: host + "/",
  name: "Perseus",
  publisher: { "@id": host + "/#organization" },
};

export const metadata: Metadata = {
  metadataBase: new URL(SITE.url),
  title: {
    default: "Perseus — SaaS security for teams that ship",
    template: "%s",
  },
  description:
    "Perseus is a SaaS security and consulting firm. Security audits, penetration testing, incident response, and ongoing monitoring for SaaS businesses.",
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
      { url: "/favicon.svg?v=2", type: "image/svg+xml" },
      { url: "/favicon-32.png?v=2", sizes: "32x32", type: "image/png" },
    ],
    apple: "/apple-touch-icon.png?v=2",
  },
};

export const viewport: Viewport = {
  themeColor: "#000000",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>
        <script type="application/ld+json" id="ld-org" dangerouslySetInnerHTML={{ __html: JSON.stringify(orgLd) }} />
        <script type="application/ld+json" id="ld-site" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteLd) }} />
        <SiteShell>{children}</SiteShell>
        <Script src="/perseus-live.js" strategy="afterInteractive" />
      </body>
    </html>
  );
}
