import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import {
  ArrowRight,
  Calendar,
  CheckCircle2,
  Clock,
  Lightbulb,
  MessageCircle,
  UserRound,
} from "lucide-react";
import { notFound } from "next/navigation";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { ArticleBody } from "@/features/blogs/article-body";
import { ShareArticleButton } from "@/features/blogs/share-article-button";
import {
  getBlogsPageContent,
  getContactCta,
  getPublishedBlogArticleBySlug,
  getPublishedBlogArticles,
  getSiteSettings,
} from "@/lib/data/content";
import { formatPublicationDate } from "@/lib/format";
import { revealIndex } from "@/lib/motion";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";
import { cn } from "@/lib/utils";
import type { BreadcrumbItem } from "@/types/content";

type BlogPageProps = { params: Promise<{ slug: string }> };

export const instant = false;

function buildArticleWhatsAppHref(phone: string | undefined, articleTitle: string): string | undefined {
  if (!phone) return undefined;
  const digits = phone.replace(/\D/g, "");
  if (digits.length < 10) return undefined;
  const text = encodeURIComponent(`Hi, I read "${articleTitle}" and would like to speak with Vijayanth Developers.`);
  return `https://wa.me/${digits}?text=${text}`;
}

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

  const categoryLabel = (id: string) => content.categories.find((item) => item.id === id)?.label ?? id;
  const explicitRelated = article.relatedSlugs.flatMap(
    (relatedSlug) => allArticles.find((item) => item.slug === relatedSlug) ?? []
  );
  // Auto-select related articles by matching category when none are explicitly picked.
  const related =
    explicitRelated.length > 0
      ? explicitRelated
      : [
          ...allArticles.filter((item) => item.slug !== article.slug && item.category === article.category),
          ...allArticles.filter((item) => item.slug !== article.slug && item.category !== article.category),
        ].slice(0, 3);
  const path = `/blogs/${article.slug}`;
  const blogsCrumb = content.banner.breadcrumbs.at(-1)?.label ?? content.banner.heading;
  const breadcrumbs: BreadcrumbItem[] = [
    { label: "Home", href: "/" },
    { label: blogsCrumb, href: "/blogs" },
    { label: article.title },
  ];

  const authorName = article.authorName?.trim() || `${settings.brandName} Editorial Team`;
  const authorRole = article.authorRole?.trim();
  const structuredSections = article.sections?.filter((section) => section.heading.trim() || section.body.trim()) ?? [];
  const hasStructuredSections = structuredSections.length > 0;

  const sidebarCta = {
    heading: article.sidebarCta?.heading?.trim() || "Schedule a Site Visit",
    description:
      article.sidebarCta?.description?.trim() ||
      "Speak directly with our advisory team to explore locations, layouts, and practical next steps.",
    buttonLabel: article.sidebarCta?.buttonLabel?.trim() || contact.primaryAction.label || "Contact Us",
    buttonHref: article.sidebarCta?.buttonHref?.trim() || "/contact",
  };
  const whatsappHref = buildArticleWhatsAppHref(settings.whatsappNumber ?? settings.phone, article.title);

  const relatedGridClass =
    related.length === 1
      ? "grid-cols-1 max-w-md"
      : related.length === 2
        ? "grid-cols-1 md:grid-cols-2"
        : "grid-cols-1 md:grid-cols-2 lg:grid-cols-3";

  return (
    <PageShell settings={settings} contact={contact}>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, breadcrumbs, path)} />
      <JsonLd
        data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: article.title,
          description: article.excerpt,
          datePublished: article.publicationDate,
          author: { "@type": "Organization", name: authorName },
          image: new URL(article.image.src, settings.siteUrl).toString(),
          articleSection: categoryLabel(article.category),
          mainEntityOfPage: `${settings.siteUrl}${path}`,
          publisher: { "@type": "Organization", name: settings.brandName, url: settings.siteUrl },
        }}
      />

      <article className="bg-background">
        {/* 1. Unified Editorial Header (single H1, no duplicate title) */}
        <header className="border-b border-secondary bg-secondary/35">
          <div className="page-container py-10 md:py-14">
            <nav aria-label="Breadcrumb">
              <ol className="flex flex-wrap items-center gap-1 type-small">
                {breadcrumbs.map((crumb, index) => {
                  const isLast = index === breadcrumbs.length - 1;
                  return (
                    <li key={crumb.label} className="inline-flex min-w-0 items-center gap-1">
                      {index > 0 ? (
                        <span aria-hidden="true" className="px-1 text-muted-foreground">
                          /
                        </span>
                      ) : null}
                      {crumb.href && !isLast ? (
                        <Link
                          href={crumb.href}
                          className="rounded-sm font-medium text-primary transition-colors duration-(--duration-fast) hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          {crumb.label}
                        </Link>
                      ) : (
                        <span
                          aria-current={isLast ? "page" : undefined}
                          className="truncate font-semibold text-electric max-w-[42ch]"
                        >
                          {crumb.label}
                        </span>
                      )}
                    </li>
                  );
                })}
              </ol>
            </nav>

            <div className="mt-6 max-w-4xl">
              <Badge
                variant="outline"
                className="border-electric/20 bg-electric-subtle text-electric"
              >
                {categoryLabel(article.category)}
              </Badge>

              <h1 className="mt-4 font-heading text-3xl font-semibold leading-[1.16] tracking-tight text-foreground sm:text-4xl lg:text-[2.75rem]">
                {article.title}
              </h1>

              <p className="mt-4 max-w-3xl font-sans text-base leading-relaxed text-muted-foreground md:text-lg">
                {article.excerpt}
              </p>

              <div className="mt-6 flex flex-wrap items-center justify-between gap-4 border-t border-secondary pt-5">
                <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-muted-foreground">
                  <span className="inline-flex items-center gap-2 font-medium text-foreground">
                    <span className="inline-flex size-8 items-center justify-center rounded-full bg-primary/10 text-primary">
                      <UserRound aria-hidden className="size-4" />
                    </span>
                    <span className="flex flex-col leading-tight">
                      <span>{authorName}</span>
                      {authorRole ? (
                        <span className="text-xs font-normal text-muted-foreground">{authorRole}</span>
                      ) : null}
                    </span>
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Calendar aria-hidden className="h-4 w-4 shrink-0 text-primary/70" />
                    <time dateTime={article.publicationDate}>
                      {formatPublicationDate(article.publicationDate)}
                    </time>
                  </span>

                  <span className="inline-flex items-center gap-1.5">
                    <Clock aria-hidden className="h-4 w-4 shrink-0 text-primary/70" />
                    <span>
                      {article.readingTimeMinutes} {content.readingTimeSuffix}
                    </span>
                  </span>
                </div>

                <ShareArticleButton title={article.title} />
              </div>
            </div>
          </div>
        </header>

        {/* 2. Hero Cover Image */}
        <div className="page-container pt-8 md:pt-10">
          <div className="relative aspect-16/9 overflow-hidden rounded-xl border border-secondary bg-secondary/40 md:aspect-21/9">
            <Image
              src={article.image.src}
              alt={article.image.alt}
              fill
              loading="eager"
              fetchPriority="high"
              sizes="(min-width: 1280px) 1200px, (min-width: 768px) 92vw, 100vw"
              className="object-cover"
            />
          </div>
        </div>

        {/* 3. 2-Column Editorial Reading Layout */}
        <div className="page-container py-10 md:py-14 lg:py-16">
          <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_320px] lg:items-start lg:gap-12">
            {/* Left Column: Main Article */}
            <div className="min-w-0 max-w-none">
              {article.introParagraph ? (
                <p className="font-sans text-lg leading-[1.8] text-foreground/90 md:text-[1.1875rem]">
                  {article.introParagraph}
                </p>
              ) : null}

              {hasStructuredSections ? (
                <div className={cn("space-y-12", article.introParagraph && "mt-10 border-t border-secondary pt-10")}>
                  {structuredSections.map((section) => (
                    <section key={section.id} id={section.id} data-reveal="subtle" className="scroll-mt-28">
                      <h2 className="font-heading text-2xl font-semibold leading-snug text-primary md:text-[1.75rem]">
                        {section.heading}
                      </h2>
                      <p className="mt-4 font-sans text-base leading-[1.8] text-muted-foreground">
                        {section.body}
                      </p>

                      {section.checklistItems && section.checklistItems.length > 0 ? (
                        <div className="mt-6 grid gap-4 sm:grid-cols-2">
                          {section.checklistItems.map((item, itemIdx) => (
                            <div
                              key={`${section.id}-item-${itemIdx}`}
                              data-reveal="subtle"
                              style={revealIndex(itemIdx % 4)}
                              className="rounded-xl border border-secondary bg-surface-raised p-5 transition-colors hover:border-primary/25"
                            >
                              <div className="flex items-start gap-3">
                                <span className="mt-0.5 inline-flex size-7 shrink-0 items-center justify-center rounded-full bg-primary/10 text-primary">
                                  <CheckCircle2 aria-hidden className="h-4 w-4 shrink-0" />
                                </span>
                                <div className="min-w-0">
                                  <h3 className="font-heading text-base font-semibold leading-snug text-foreground">
                                    {item.title}
                                  </h3>
                                  <p className="mt-1.5 font-sans text-sm leading-relaxed text-muted-foreground">
                                    {item.description}
                                  </p>
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      ) : null}
                    </section>
                  ))}
                </div>
              ) : (
                <div
                  data-reveal="subtle"
                  className={cn(article.introParagraph && "mt-10 border-t border-secondary pt-10")}
                >
                  <ArticleBody blocks={article.body} />
                </div>
              )}

              {/* Key Takeaway Callout */}
              {article.keyTakeaway?.text ? (
                <aside
                  aria-label={article.keyTakeaway.label || "Key Takeaway"}
                  data-reveal="subtle"
                  className="mt-12 rounded-r-xl border-l-4 border-primary bg-secondary/45 p-6 md:p-7"
                >
                  <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                    <Lightbulb aria-hidden className="h-4 w-4 shrink-0" />
                    {article.keyTakeaway.label || "Key Takeaway"}
                  </p>
                  {article.keyTakeaway.heading ? (
                    <h3 className="mt-2 font-heading text-xl font-semibold text-foreground">
                      {article.keyTakeaway.heading}
                    </h3>
                  ) : null}
                  <p className="mt-2 font-sans text-base leading-relaxed text-foreground/85">
                    {article.keyTakeaway.text}
                  </p>
                </aside>
              ) : null}
            </div>

            {/* Right Column: Sticky Desktop Sidebar */}
            <aside className="space-y-6 lg:sticky lg:top-28">
              {hasStructuredSections ? (
                <nav
                  aria-label="In this article"
                  data-reveal="right"
                  className="rounded-xl border border-secondary bg-surface-raised p-5"
                >
                  <p className="type-label text-primary/70">In This Article</p>
                  <ol className="mt-4 space-y-2.5">
                    {structuredSections.map((section, idx) => (
                      <li key={section.id}>
                        <a
                          href={`#${section.id}`}
                          className="group flex items-start gap-2.5 rounded-lg py-1 text-sm leading-snug text-muted-foreground transition-colors hover:text-primary focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring"
                        >
                          <span className="mt-0.5 font-sans text-xs font-semibold tabular-nums text-primary/50 group-hover:text-primary">
                            {String(idx + 1).padStart(2, "0")}
                          </span>
                          <span className="group-hover:underline">{section.heading}</span>
                        </a>
                      </li>
                    ))}
                  </ol>
                </nav>
              ) : null}

              {/* Dark Forest Green Advisory CTA Card */}
              <div
                data-reveal="right"
                style={revealIndex(1)}
                className="rounded-xl bg-primary p-6 text-primary-foreground shadow-sm"
              >
                <p className="type-label text-secondary/80">Advisory Support</p>
                <h2 className="mt-2 font-heading text-xl font-semibold leading-snug text-primary-foreground">
                  {sidebarCta.heading}
                </h2>
                <p className="mt-2.5 font-sans text-sm leading-relaxed text-primary-foreground/80">
                  {sidebarCta.description}
                </p>

                <div className="mt-5 flex flex-col gap-2.5">
                  <Link
                    href={sidebarCta.buttonHref}
                    className={cn(
                      buttonVariants({ size: "sm" }),
                      "inline-flex w-full items-center justify-center gap-2 bg-secondary text-foreground hover:bg-background"
                    )}
                  >
                    <span>{sidebarCta.buttonLabel}</span>
                    <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
                  </Link>

                  {whatsappHref ? (
                    <a
                      href={whatsappHref}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={cn(
                        buttonVariants({ variant: "outline", size: "sm" }),
                        "inline-flex w-full items-center justify-center gap-2 border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10 hover:text-primary-foreground"
                      )}
                    >
                      <MessageCircle aria-hidden className="h-4 w-4 shrink-0" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  ) : null}
                </div>
              </div>
            </aside>
          </div>
        </div>
      </article>

      {/* 4. Balanced Related Articles Section */}
      {related.length > 0 ? (
        <section aria-labelledby="related-articles-heading" className="border-t border-secondary bg-secondary/50 py-section">
          <div className="page-container">
            <div data-reveal="left">
              <p className="type-label text-electric">{content.relatedEyebrow}</p>
              <h2 id="related-articles-heading" className="mt-2 font-heading text-3xl font-semibold text-primary">
                {content.relatedHeading}
              </h2>
            </div>
            <div className={cn("mt-8 grid gap-6", relatedGridClass)}>
              {related.map((item, index) => (
                <article
                  key={item.id}
                  data-reveal="subtle"
                  style={revealIndex(index)}
                  className="flex h-full flex-col overflow-hidden rounded-xl border border-secondary bg-surface-raised transition-shadow hover:shadow-sm"
                >
                  <Link
                    href={`/blogs/${item.slug}`}
                    className="interaction-image-group relative block aspect-16/10 overflow-hidden"
                  >
                    <Image
                      src={item.image.src}
                      alt={item.image.alt}
                      fill
                      sizes={related.length === 2 ? "(min-width: 768px) 50vw, 100vw" : "(min-width: 1024px) 33vw, (min-width: 768px) 50vw, 100vw"}
                      className="interaction-image-zoom object-cover"
                    />
                  </Link>
                  <div className="flex flex-1 flex-col p-6">
                    <div className="flex items-center justify-between gap-2">
                      <Badge variant="outline" className="border-electric/20 bg-electric-subtle text-electric">
                        {categoryLabel(item.category)}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {item.readingTimeMinutes} {content.readingTimeSuffix}
                      </span>
                    </div>
                    <h3 className="mt-4 font-heading text-xl font-semibold leading-snug text-primary">
                      <Link href={`/blogs/${item.slug}`} className="hover:underline">
                        {item.title}
                      </Link>
                    </h3>
                    <p className="mt-2 line-clamp-2 font-sans text-sm leading-relaxed text-muted-foreground">
                      {item.excerpt}
                    </p>
                    <Link
                      href={`/blogs/${item.slug}`}
                      className="mt-auto inline-flex items-center gap-2 pt-5 text-sm font-medium text-primary hover:underline"
                    >
                      <span>{content.readMoreLabel}</span>
                      <ArrowRight aria-hidden className="h-4 w-4 shrink-0" />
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
