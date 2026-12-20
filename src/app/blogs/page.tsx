import type { Metadata } from "next";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { BlogExplorer } from "@/features/blogs/blog-explorer";
import { getBlogsPageContent, getPublishedBlogArticles, getSiteSettings } from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

const PATH = "/blogs";

export async function generateMetadata(): Promise<Metadata> {
  const [content, settings] = await Promise.all([getBlogsPageContent(), getSiteSettings()]);
  return buildPageMetadata({ seo: content.seo, path: PATH, siteName: settings.brandName });
}

export default async function BlogsPage() {
  const [settings, content, articles] = await Promise.all([
    getSiteSettings(),
    getBlogsPageContent(),
    getPublishedBlogArticles(),
  ]);

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, content.banner.breadcrumbs, PATH)} />
      <PageShell settings={settings}>
        <PageBanner content={content.banner} />
        <BlogExplorer articles={articles} content={content} />
      </PageShell>
    </>
  );
}
