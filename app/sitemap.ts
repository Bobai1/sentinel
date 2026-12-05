import type { MetadataRoute } from "next";
import { caseStudies, services } from "@/lib/perseus/content";
import { SITE } from "@/lib/perseus/site";

export default function sitemap(): MetadataRoute.Sitemap {
  const paths = [
    "/",
    "/services",
    ...services.map((service) => `/services/${service.id}`),
    "/case-studies",
    ...caseStudies.map((study) => `/case-studies/${study.id}`),
    "/team",
    "/why-perseus",
    "/contact",
    "/security",
    "/sentinel",
  ];
  return paths.map((path) => ({
    url: `${SITE.url}${path}`,
  }));
}
