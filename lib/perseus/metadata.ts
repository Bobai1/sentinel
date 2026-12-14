import type { Metadata } from "next";
import { SITE } from "./site";

export function pageMetadata({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}): Metadata {
  return {
    title,
    description,
    alternates: { canonical: path },
    openGraph: {
      title,
      description,
      url: path,
      type: "website",
      images: [{ url: "/og.png", alt: SITE.name }],
    },
    twitter: {
      card: "summary_large_image",
      site: SITE.twitterHandle,
      title,
      description,
      images: ["/og.png"],
    },
  };
}
