import type { MetadataRoute } from "next";
import { getProjects, getPublishedBlogArticles, getServiceDetails, getSiteSettings } from "@/lib/data/content";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  const [settings, services, projects, articles] = await Promise.all([
    getSiteSettings(),
    getServiceDetails(),
    getProjects(),
    getPublishedBlogArticles(),
  ]);
  const paths = [
    "",
    "/about",
    ...services.map((service) => `/services/${service.slug}`),
    "/projects",
    ...projects.map((project) => `/projects/${project.slug}`),
    "/gallery",
    "/careers",
    "/blogs",
    ...articles.map((article) => `/blogs/${article.slug}`),
    "/contact",
  ];
  return paths.map((path) => ({
    url: `${settings.siteUrl}${path}`,
    changeFrequency: path === "" ? "weekly" : "monthly",
    priority: path === "" ? 1 : 0.8,
  }));
}
