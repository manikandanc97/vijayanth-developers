"use client";

import Image from "next/image";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { useMemo, useState } from "react";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ArticleMeta } from "@/features/blogs/article-meta";
import { revealIndex } from "@/lib/motion";
import { cn } from "@/lib/utils";
import type { BlogArticle, BlogCategory, BlogsPageContent } from "@/types/content";

const INITIAL_GRID_COUNT = 6;
const LOAD_MORE_STEP = 6;

export function BlogExplorer({
  articles,
  content,
}: {
  articles: BlogArticle[];
  content: BlogsPageContent;
}) {
  const [activeCategory, setActiveCategory] = useState<"all" | BlogCategory>("all");
  const [visibleCount, setVisibleCount] = useState(INITIAL_GRID_COUNT);
  const [hasInteracted, setHasInteracted] = useState(false);

  const categoryCounts = useMemo(() => {
    const counts = new Map<BlogCategory, number>();
    for (const article of articles) {
      counts.set(article.category, (counts.get(article.category) ?? 0) + 1);
    }
    return counts;
  }, [articles]);

  const filtered = useMemo(
    () =>
      activeCategory === "all"
        ? articles
        : articles.filter((article) => article.category === activeCategory),
    [articles, activeCategory]
  );

  const featured = useMemo(
    () => filtered.find((article) => article.featured) ?? null,
    [filtered]
  );

  const gridArticles = useMemo(
    () =>
      featured
        ? filtered.filter((article) => article.id !== featured.id)
        : filtered,
    [filtered, featured]
  );

  const visibleGridArticles = gridArticles.slice(0, visibleCount);
  const hasMore = gridArticles.length > visibleCount;

  const getCategoryLabel = (id: BlogCategory) =>
    content.categories.find((item) => item.id === id)?.label ?? id;

  const handleSelectCategory = (next: "all" | BlogCategory) => {
    setHasInteracted(true);
    setActiveCategory(next);
    setVisibleCount(INITIAL_GRID_COUNT);
  };

  const tabs: { id: "all" | BlogCategory; label: string; count: number }[] = [
    { id: "all", label: content.allCategoriesLabel, count: articles.length },
    ...content.categories.map((item) => ({
      id: item.id,
      label: item.label,
      count: categoryCounts.get(item.id) ?? 0,
    })),
  ];

  return (
    <div className="bg-background">
      {/* Minimal Horizontal Underline Category Tabs */}
      <section aria-label={content.categoryFilterLabel} className="pt-10 md:pt-14">
        <div data-reveal="subtle" className="page-container">
          <Tabs
            value={activeCategory}
            onValueChange={(next) => handleSelectCategory(next as "all" | BlogCategory)}
            className="gap-0"
          >
            <TabsList
              variant="line"
              aria-label={content.categoryFilterLabel}
              className="flex h-auto w-full justify-start gap-7 overflow-x-auto rounded-none border-b border-primary/15 bg-transparent p-0 pb-px [-ms-overflow-style:none] [scrollbar-width:none] sm:gap-9 [&::-webkit-scrollbar]:hidden"
            >
              {tabs.map((tab) => {
                const isActive = activeCategory === tab.id;
                return (
                  <TabsTrigger
                    key={tab.id}
                    value={tab.id}
                    className={cn(
                      "group relative -mb-px h-auto flex-none shrink-0 cursor-pointer items-center gap-2 rounded-none border-0 border-b-2 bg-transparent px-0 pt-0 pb-4 text-sm font-medium tracking-wide whitespace-nowrap shadow-none transition-colors after:hidden focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background data-active:bg-transparent data-active:shadow-none",
                      isActive
                        ? "border-primary text-primary data-active:border-primary data-active:text-primary"
                        : "border-transparent text-foreground/65 hover:text-primary"
                    )}
                  >
                    <span>{tab.label}</span>
                    <span
                      className={cn(
                        "inline-flex items-center gap-1.5 text-[11px] font-medium tabular-nums transition-colors",
                        isActive
                          ? "text-electric"
                          : "text-foreground/45 group-hover:text-electric/80"
                      )}
                    >
                      {isActive ? (
                        <span
                          aria-hidden="true"
                          className="size-1.5 rounded-full bg-electric"
                        />
                      ) : null}
                      {tab.count}
                    </span>
                  </TabsTrigger>
                );
              })}
            </TabsList>
          </Tabs>
        </div>
      </section>

      {/* Featured Lead Article */}
      {featured ? (
        <section
          aria-labelledby="featured-article-heading"
          className="pt-12 pb-14 md:pt-14 md:pb-16"
        >
          <div className="page-container">
            <article className="grid grid-cols-1 items-center gap-8 lg:grid-cols-12 lg:gap-12">
              <div data-image-reveal="" className="lg:col-span-7">
                <Link
                  href={`/blogs/${featured.slug}`}
                  className="group relative block aspect-[16/10] w-full overflow-hidden rounded-2xl bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                >
                  <Image
                    src={featured.image.src}
                    alt={featured.image.alt}
                    fill
                    loading="eager"
                    fetchPriority="high"
                    sizes="(min-width: 1024px) 58vw, 100vw"
                    className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                  />
                </Link>
              </div>

              <div
                data-reveal="right"
                data-revealed={hasInteracted ? "" : undefined}
                style={revealIndex(1)}
                className="flex flex-col items-start lg:col-span-5"
              >
                <p className="text-xs font-semibold uppercase tracking-[0.18em] text-electric">
                  {getCategoryLabel(featured.category)}
                </p>

                <h2
                  id="featured-article-heading"
                  className="mt-4 font-serif text-3xl font-medium leading-[1.18] tracking-tight text-foreground sm:text-4xl lg:text-[2.5rem]"
                >
                  <Link
                    href={`/blogs/${featured.slug}`}
                    className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {featured.title}
                  </Link>
                </h2>

                <p className="mt-5 text-base leading-relaxed text-foreground/75">
                  {featured.excerpt}
                </p>

                <ArticleMeta
                  article={featured}
                  readingTimeSuffix={content.readingTimeSuffix}
                  className="mt-6 text-xs tracking-wide text-foreground/60"
                />

                <Link
                  href={`/blogs/${featured.slug}`}
                  className="group mt-7 inline-flex items-center gap-2 text-sm font-semibold text-primary transition-colors hover:text-electric focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                >
                  <span>{content.readMoreLabel}</span>
                  <ArrowRight
                    aria-hidden="true"
                    className="size-4 transition-transform duration-200 group-hover:translate-x-1"
                  />
                </Link>
              </div>
            </article>
          </div>
        </section>
      ) : null}

      {/* 3-Column Boxless Editorial Grid */}
      {visibleGridArticles.length > 0 ? (
        <section aria-label={content.latestHeading} className="pb-16 md:pb-20">
          <div className="page-container">
            <div
              className={cn(
                featured
                  ? "border-t border-primary/15 pt-14"
                  : "pt-12 md:pt-14"
              )}
            >
              <div className="grid grid-cols-1 gap-x-8 gap-y-12 md:grid-cols-2 lg:grid-cols-3">
                {visibleGridArticles.map((article, index) => (
                  <article
                    key={article.id}
                    data-reveal="subtle"
                    data-revealed={hasInteracted || index >= INITIAL_GRID_COUNT ? "" : undefined}
                    style={revealIndex(index % 6)}
                    className="group flex flex-col"
                  >
                    <Link
                      href={`/blogs/${article.slug}`}
                      className="relative block aspect-[4/3] w-full overflow-hidden rounded-xl bg-secondary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-4 focus-visible:ring-offset-background"
                    >
                      <Image
                        src={article.image.src}
                        alt={article.image.alt}
                        fill
                        sizes="(min-width: 1024px) 31vw, (min-width: 768px) 46vw, 100vw"
                        className="object-cover transition-transform duration-500 ease-out group-hover:scale-[1.03]"
                      />
                    </Link>

                    <div className="mt-5 flex items-center gap-2 text-xs tracking-wide">
                      <span className="font-semibold uppercase tracking-[0.12em] text-electric">
                        {getCategoryLabel(article.category)}
                      </span>
                      <span aria-hidden="true" className="text-foreground/35">
                        ·
                      </span>
                      <span className="text-foreground/60">
                        {article.readingTimeMinutes} {content.readingTimeSuffix}
                      </span>
                    </div>

                    <h3 className="mt-3 font-serif text-xl font-medium leading-[1.3] text-foreground sm:text-[1.35rem]">
                      <Link
                        href={`/blogs/${article.slug}`}
                        className="transition-colors hover:text-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                      >
                        {article.title}
                      </Link>
                    </h3>

                    <p className="mt-2.5 line-clamp-2 text-sm leading-relaxed text-foreground/72">
                      {article.excerpt}
                    </p>
                  </article>
                ))}
              </div>

              {hasMore ? (
                <div data-reveal="subtle" className="mt-14 flex justify-center">
                  <button
                    type="button"
                    onClick={() => {
                      setHasInteracted(true);
                      setVisibleCount((prev) => prev + LOAD_MORE_STEP);
                    }}
                    className="inline-flex cursor-pointer items-center justify-center rounded-full border border-primary/30 bg-transparent px-7 py-3 text-sm font-medium text-primary transition-colors hover:border-primary hover:bg-primary hover:text-primary-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background"
                  >
                    {content.loadMoreLabel ?? "Load More Articles"}
                  </button>
                </div>
              ) : null}
            </div>
          </div>
        </section>
      ) : null}

      {/* Closing Forest Green Strip */}
      <section aria-labelledby="blogs-closing-heading" className="pb-16 md:pb-24">
        <div className="page-container">
          <div data-reveal="" className="flex flex-col gap-6 rounded-2xl bg-primary px-7 py-9 text-primary-foreground sm:px-10 sm:py-11 lg:flex-row lg:items-center lg:justify-between lg:px-12">
            <div className="max-w-xl">
              <h2
                id="blogs-closing-heading"
                className="font-serif text-2xl font-medium leading-tight text-primary-foreground sm:text-3xl"
              >
                {content.closingHeading ?? "Planning your next property step?"}
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-secondary/85 sm:text-base">
                {content.closingDescription ??
                  "Speak with our team for practical guidance or browse our residential developments."}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                href={content.closingPrimaryAction?.href ?? "/contact"}
                className="inline-flex items-center justify-center gap-2 rounded-full bg-secondary px-6 py-3 text-sm font-semibold text-primary transition-colors hover:bg-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                <span>{content.closingPrimaryAction?.label ?? "Enquire Now"}</span>
                <ArrowRight aria-hidden="true" className="size-4" />
              </Link>
              <Link
                href={content.closingSecondaryAction?.href ?? "/projects"}
                className="inline-flex items-center justify-center rounded-full border border-secondary/45 px-6 py-3 text-sm font-medium text-primary-foreground transition-colors hover:border-secondary hover:bg-secondary/10 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-secondary focus-visible:ring-offset-2 focus-visible:ring-offset-primary"
              >
                {content.closingSecondaryAction?.label ?? "View Projects"}
              </Link>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
