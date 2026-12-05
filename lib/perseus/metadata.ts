import type { Metadata } from "next";
import { SITE } from "./content";

export function pageMetadata(input: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title: input.title,
    description: input.description,
    alternates: { canonical: input.path },
    openGraph: {
      title: input.title,
      description: input.description,
      url: input.path,
      type: "website",
      siteName: SITE.name,
      locale: "en_US",
      images: [{ url: "/og.png", width: 1200, height: 630, alt: "Perseus" }],
    },
    twitter: {
      card: "summary_large_image",
      site: SITE.twitterHandle,
      title: input.title,
      description: input.description,
      images: ["/og.png"],
    },
  };
}
