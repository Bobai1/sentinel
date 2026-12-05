import type { MetadataRoute } from "next";
import { SITE } from "@/lib/perseus/content";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
      disallow: ["/api/", "/sentinel/login"],
    },
    sitemap: `${SITE.url}/sitemap.xml`,
  };
}
