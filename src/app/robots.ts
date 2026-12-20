import type { MetadataRoute } from "next";
import { getSiteSettings } from "@/lib/data/content";

/** Public pages are crawlable; the CMS and its API are not. */
export default async function robots(): Promise<MetadataRoute.Robots> {
  const settings = await getSiteSettings();
  return {
    rules: [{ userAgent: "*", allow: "/", disallow: ["/admin", "/api"] }],
    sitemap: `${settings.siteUrl}/sitemap.xml`,
    host: settings.siteUrl,
  };
}
