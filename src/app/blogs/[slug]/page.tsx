import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { Badge } from "@/components/ui/badge";
import { ArticleBody } from "@/features/blogs/article-body";
import { ArticleMeta } from "@/features/blogs/article-meta";
import {
  getBlogsPageContent,
  getContactCta,
  getPublishedBlogArticleBySlug,
  getPublishedBlogArticles,
  getSiteSettings,
} from "@/lib/data/content";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import type { PageBannerContent } from "@/types/content";

type BlogPageProps = { params: Promise<{ slug: string }> };

export const instant = false;

export async function generateMetadata({ params }: BlogPageProps): Promise<Metadata> {
  const { slug } = await params;
  const [article, settings] = await Promise.all([getPublishedBlogArticleBySlug(slug), getSiteSettings()]);
  if (!article) return {};
  return buildPageMetadata({
    seo: article.seo,
    path: `/blogs/${article.slug}`,
    siteName: settings.brandName,
    type: "article",
    image: article.image,
    publishedTime: article.publicationDate,
  });
}

export default async function BlogDetailPage({ params }: BlogPageProps) {
  const { slug } = await params;
  const [settings, content, article, allArticles] = await Promise.all([
    getSiteSettings(),
    getBlogsPageContent(),
    getPublishedBlogArticleBySlug(slug),
    getPublishedBlogArticles(),
  ]);
  if (!article) notFound();
  const contact = await getContactCta(content.contactCta);

  const categoryLabel = (id: string) => content.categories.find((item) => item.id === id)?.label;
  const related = article.relatedSlugs.flatMap((relatedSlug) => allArticles.find((item) => item.slug === relatedSlug) ?? []);
  const path = `/blogs/${article.slug}`;
  const blogsCrumb = content.banner.breadcrumbs.at(-1)?.label ?? content.banner.heading;
  const banner: PageBannerContent = {
    ariaLabel: `${article.title} article header`,
    breadcrumbs: [{ label: "Home", href: "/" }, { label: blogsCrumb, href: "/blogs" }, { label: article.title }],
    heading: article.title,
    lead: article.excerpt,
  };

  return (
    <PageShell settings={settings} contact={contact}>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, banner.breadcrumbs, path)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publicationDate,
          image: new URL(article.image.src, settings.siteUrl).toString(),
          articleSection: categoryLabel(article.category) ?? article.category,
          mainEntityOfPage: `${settings.siteUrl}${path}`,
          publisher: { "@type": "Organization", name: settings.brandName, url: settings.siteUrl },
        }}
      />
      <PageBanner content={banner} />
      <article>
        <header className="py-section">
          <div className="page-container-narrow text-center">
            <Badge variant="electric">{categoryLabel(article.category) ?? article.category}</Badge>
            <h1 className="mt-5 type-h1 text-primary">{article.title}</h1>
            <ArticleMeta article={article} readingTimeSuffix={content.readingTimeSuffix} className="mx-auto mt-5 justify-center gap-y-0" />
          </div>
          <div className="page-container mt-10">
            <div data-image-reveal="" className="relative aspect-16/9 overflow-hidden rounded-hero">
              <Image
                src={article.image.src}
                alt={article.image.alt}
                fill
                loading="eager"
                fetchPriority="high"
                sizes="(min-width: 1280px) 1152px, 100vw"
                className="object-cover"
              />
            </div>
          </div>
        </header>
        <div className="page-container-narrow pb-section">
          <div className="border-t border-border pt-9">
            <ArticleBody blocks={article.body} />
          </div>
        </div>
      </article>

      {related.length ? (
        <section aria-labelledby="related-articles-heading" className="bg-secondary py-section">
          <div className="page-container">
            <p className="type-label text-electric">{content.relatedEyebrow}</p>
            <h2 id="related-articles-heading" className="mt-3 type-h2 text-primary">
              {content.relatedHeading}
            </h2>
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {related.map((item) => (
                <article key={item.id} className="overflow-hidden rounded-card border border-border bg-surface-raised">
                  <Link href={`/blogs/${item.slug}`} className="interaction-image-group relative block aspect-16/10 overflow-hidden">
                    <Image src={item.image.src} alt={item.image.alt} fill sizes="(min-width: 1024px) 33vw, 100vw" className="interaction-image-zoom object-cover" />
                  </Link>
                  <div className="p-6">
                    <Badge variant="outline">{categoryLabel(item.category)}</Badge>
                    <h3 className="mt-4 type-h3 text-primary">
                      <Link href={`/blogs/${item.slug}`}>{item.title}</Link>
                    </h3>
                    <Link href={`/blogs/${item.slug}`} className="mt-5 inline-flex items-center gap-2 font-medium text-primary">
                      {content.readMoreLabel}
                      <ArrowRight aria-hidden className="size-4" />
                    </Link>
                  </div>
                </article>
              ))}
            </div>
          </div>
        </section>
      ) : null}
    </PageShell>
  );
}
