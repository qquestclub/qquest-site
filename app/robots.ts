import type { MetadataRoute } from "next";
import { getBaseUrl, toAbsoluteUrl } from "@/lib/seo";

/** Generates robots.txt allowing crawler indexing and linking the XML sitemap. */
export default function robots(): MetadataRoute.Robots {
  return {
    rules: {
      userAgent: "*",
      allow: "/",
    },
    sitemap: toAbsoluteUrl("/sitemap.xml"),
    host: getBaseUrl(),
  };
}
