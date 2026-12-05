import type { MetadataRoute } from "next";
import { caseStudies, services, SITE } from "@/lib/perseus/content";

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
    url: path === "/" ? `${SITE.url}/` : `${SITE.url}${path}`,
    changeFrequency: "monthly",
    priority: path === "/" ? 1 : path === "/sentinel" ? 0.8 : 0.6,
  }));
}
