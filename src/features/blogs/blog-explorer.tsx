"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, BookOpen } from "lucide-react";
import { useMemo, useState } from "react";
import { EmptyState } from "@/components/shared/empty-state";
import { Badge } from "@/components/ui/badge";
import { buttonVariants } from "@/components/ui/button";
import { FilterPill } from "@/components/ui/filter-pill";
import { ArticleMeta } from "@/features/blogs/article-meta";
import type { BlogArticle, BlogCategory, BlogsPageContent } from "@/types/content";

export function BlogExplorer({ articles, content }: { articles: BlogArticle[]; content: BlogsPageContent }) {
  const [category, setCategory] = useState<"all" | BlogCategory>("all");
  const featured = articles.find((article) => article.featured);
  const filtered = useMemo(
    () => articles.filter((article) => category === "all" || article.category === category),
    [articles, category]
  );
  const gridArticles = category === "all" && featured
    ? filtered.filter((article) => article.id !== featured.id)
    : filtered;

  return (
    <>
      {featured && category === "all" ? (
        <section aria-labelledby="featured-article-heading" className="pb-section">
          <div className="page-container">
            <p className="type-label text-electric">{content.featuredLabel}</p>
            <article className="mt-6 grid overflow-hidden rounded-hero border border-border bg-surface-raised lg:grid-cols-[1.15fr_0.85fr]">
              <Link href={`/blogs/${featured.slug}`} className="interaction-image-group relative min-h-80 overflow-hidden lg:min-h-[480px]">
                <Image src={featured.image.src} alt={featured.image.alt} fill sizes="(min-width: 1024px) 58vw, 100vw" className="interaction-image-zoom object-cover" priority />
              </Link>
              <div className="flex flex-col items-start justify-center p-7 sm:p-10 lg:p-12">
                <Badge variant="electric">{content.categories.find((item) => item.id === featured.category)?.label}</Badge>
                <h2 id="featured-article-heading" className="mt-5 type-h1 text-primary"><Link href={`/blogs/${featured.slug}`}>{featured.title}</Link></h2>
                <p className="mt-4 type-lead text-muted-foreground">{featured.excerpt}</p>
                <div className="mt-5"><ArticleMeta article={featured} readingTimeSuffix={content.readingTimeSuffix} /></div>
                <Link href={`/blogs/${featured.slug}`} className={buttonVariants({ variant: "default", className: "mt-7" })}>{content.readMoreLabel}<ArrowRight aria-hidden data-icon="inline-end" /></Link>
              </div>
            </article>
          </div>
        </section>
      ) : null}

      <section aria-labelledby="latest-articles-heading" className="bg-secondary py-section">
        <div className="page-container">
          <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
            <div><p className="type-label text-electric">{content.libraryEyebrow}</p><h2 id="latest-articles-heading" className="mt-3 type-h2 text-primary">{content.latestHeading}</h2></div>
            <div role="group" aria-label={content.categoryFilterLabel} className="flex flex-wrap gap-2">
              <FilterPill pressed={category === "all"} onClick={() => setCategory("all")} className={category === "all" ? undefined : "bg-background"}>{content.allCategoriesLabel}</FilterPill>
              {content.categories.map((item) => (
                <FilterPill key={item.id} pressed={category === item.id} onClick={() => setCategory(item.id)} className={category === item.id ? undefined : "bg-background"}>{item.label}</FilterPill>
              ))}
            </div>
          </div>

          {gridArticles.length ? (
            <div className="mt-10 grid gap-7 md:grid-cols-2 xl:grid-cols-3">
              {gridArticles.map((article) => (
                <article key={article.id} className="interaction-card-lift overflow-hidden rounded-card border border-border bg-surface-raised">
                  <Link href={`/blogs/${article.slug}`} className="interaction-image-group relative block aspect-16/10 overflow-hidden"><Image src={article.image.src} alt={article.image.alt} fill sizes="(min-width: 1280px) 380px, (min-width: 768px) 50vw, 100vw" className="interaction-image-zoom object-cover" /></Link>
                  <div className="p-6"><Badge variant="outline">{content.categories.find((item) => item.id === article.category)?.label}</Badge><h3 className="mt-4 type-h3 text-primary"><Link href={`/blogs/${article.slug}`}>{article.title}</Link></h3><p className="mt-3 type-small text-muted-foreground">{article.excerpt}</p><div className="mt-5"><ArticleMeta article={article} readingTimeSuffix={content.readingTimeSuffix} /></div><Link href={`/blogs/${article.slug}`} className="mt-5 inline-flex items-center gap-2 font-medium text-primary">{content.readMoreLabel}<ArrowRight aria-hidden className="size-4" /></Link></div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState icon={BookOpen} iconClassName="size-9" heading={content.emptyHeading} lead={content.emptyLead} className="mt-10 bg-background px-6 py-14 sm:py-18" />
          )}
        </div>
      </section>
    </>
  );
}
