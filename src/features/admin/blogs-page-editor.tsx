"use client";

import { useCallback, useMemo, useState } from "react";
import Image from "next/image";
import {
  ExternalLink,
  ImageOff,
  Pencil,
  Plus,
  Search,
  Star,
  X,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { DeleteRecordButton } from "@/components/admin/delete-record-button";
import { FieldGrid, TextAreaField, TextField, useEditor, type SaveAction } from "@/components/admin/form-kit";
import { isPreviewableImageSrc } from "@/components/admin/image-src";
import { CanvasDivider, SectionEditorShell, type EditorSectionMeta } from "@/components/admin/section-editor-shell";
import { ViewDivider, ViewField, ViewGrid } from "@/components/admin/section-view";
import { InlineBlogArticleForm } from "@/features/admin/inline-blog-article-form";
import { formatPublicationDate } from "@/lib/format";
import { cn } from "@/lib/utils";
import type { ActionResult, BlogArticleInput, BlogsPageEditorInput } from "@/types/admin";
import type { BlogArticle } from "@/types/content";

type BlogsSectionId = "articles" | "header" | "labels" | "categories";

function ArticleRowThumb({ src, alt }: { src: string; alt: string }) {
  const [failed, setFailed] = useState(false);
  if (!isPreviewableImageSrc(src) || failed) {
    return (
      <div
        aria-hidden
        className="flex h-11 w-16 shrink-0 items-center justify-center rounded-lg border border-secondary bg-secondary/45 text-muted-foreground"
      >
        <ImageOff className="h-4 w-4 shrink-0" />
      </div>
    );
  }
  return (
    <div className="relative h-11 w-16 shrink-0 overflow-hidden rounded-lg border border-secondary bg-secondary/30">
      <Image
        src={src}
        alt={alt}
        fill
        sizes="64px"
        className="object-cover"
        onError={() => setFailed(true)}
      />
    </div>
  );
}

export function BlogsPageEditor({
  initial,
  articles,
  save,
  saveArticle,
  deleteArticle,
}: {
  initial: BlogsPageEditorInput;
  articles: BlogArticle[];
  save: SaveAction<BlogsPageEditorInput>;
  saveArticle: SaveAction<BlogArticleInput, string>;
  deleteArticle: (id: string) => Promise<ActionResult<unknown>>;
}) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<BlogsSectionId>("articles");
  const [searchQuery, setSearchQuery] = useState("");
  const [categoryFilter, setCategoryFilter] = useState<string>("all");
  const [editingArticle, setEditingArticle] = useState<BlogArticleInput | null>(null);

  const openNewArticle = () => {
    setEditingArticle({
      id: "",
      slug: "",
      title: "",
      excerpt: "",
      category: value.categories[0]?.id ?? "real-estate",
      publicationDate: new Date().toISOString().slice(0, 10),
      readingTimeMinutes: 3,
      image: { src: "", alt: "", width: 1200, height: 800 },
      authorName: "Vijayanth Editorial Team",
      introParagraph: "",
      sections: [],
      body: [],
      relatedSlugs: [],
      status: "published",
      featured: false,
      displayOrder: articles.reduce((max, item) => Math.max(max, item.displayOrder), 0) + 1,
      seo: { title: "", description: "" },
    });
  };

  const categories = value.categories;
  const categoryLabel = useCallback(
    (id: string) => categories.find((category) => category.id === id)?.label ?? id,
    [categories]
  );

  const filteredArticles = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return articles.filter((article) => {
      if (categoryFilter !== "all" && article.category !== categoryFilter) return false;
      if (!q) return true;
      return (
        article.title.toLowerCase().includes(q) ||
        article.slug.toLowerCase().includes(q) ||
        categoryLabel(article.category).toLowerCase().includes(q)
      );
    });
  }, [articles, categoryFilter, searchQuery, categoryLabel]);

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "articles",
      label: "Articles",
      description: "Manage published posts, drafts, featured status, and editorial content.",
      count: articles.length,
    },
    {
      id: "header",
      label: "Page Header & SEO",
      description: "Banner copy, introduction, and search metadata for the Blogs listing page.",
    },
    {
      id: "labels",
      label: "Section Labels",
      description: "Featured badge, library heading, read-more text, and empty state copy.",
    },
    {
      id: "categories",
      label: "Categories",
      description: "Labels used for Blogs page filters and article tags.",
      count: value.categories.length,
    },
  ];

  const viewContent = (
    <>
      {activeId === "articles" && (
        editingArticle ? (
          <InlineBlogArticleForm
            key={editingArticle.id || "new"}
            initial={editingArticle}
            categories={value.categories}
            saveArticle={saveArticle}
            deleteArticle={deleteArticle}
            onClose={() => setEditingArticle(null)}
            onSaved={() => setEditingArticle(null)}
          />
        ) : (
        <div className="min-w-0 space-y-5">
          {/* Action bar inside right pane header context */}
          <div className="flex min-w-0 flex-wrap items-center justify-between gap-3">
            <p className="type-small text-muted-foreground">
              Showing <span className="font-semibold text-foreground tabular-nums">{filteredArticles.length}</span> of{" "}
              <span className="font-semibold text-foreground tabular-nums">{articles.length}</span> articles
            </p>
            <Button
              type="button"
              size="sm"
              onClick={openNewArticle}
              className="inline-flex shrink-0 items-center justify-center gap-2"
            >
              <Plus aria-hidden className="h-4 w-4 shrink-0" />
              <span>New Article</span>
            </Button>
          </div>

          {/* Search + Category filter pills */}
          <div className="min-w-0 space-y-3 rounded-xl border border-secondary bg-surface-raised p-4">
            <div className="relative min-w-0">
              <Search
                aria-hidden
                className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 shrink-0 -translate-y-1/2 text-muted-foreground"
              />
              <Input
                type="search"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                placeholder="Search articles by title, slug, or category…"
                aria-label="Search blog articles"
                className="h-9 w-full bg-background pr-9 pl-9 text-sm"
              />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery("")}
                  aria-label="Clear search"
                  className="absolute top-1/2 right-2.5 -translate-y-1/2 rounded-full p-0.5 text-muted-foreground hover:text-foreground"
                >
                  <X aria-hidden className="h-4 w-4 shrink-0" />
                </button>
              )}
            </div>

            <div className="flex flex-wrap gap-1.5" role="group" aria-label="Filter by category">
              <button
                type="button"
                onClick={() => setCategoryFilter("all")}
                className={cn(
                  "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                  categoryFilter === "all"
                    ? "border-primary bg-primary text-primary-foreground"
                    : "border-secondary bg-background text-muted-foreground hover:border-primary/30 hover:text-primary"
                )}
              >
                All ({articles.length})
              </button>
              {value.categories.map((category) => {
                const count = articles.filter((a) => a.category === category.id).length;
                const active = categoryFilter === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() => setCategoryFilter(category.id)}
                    className={cn(
                      "cursor-pointer rounded-full border px-3 py-1 text-xs font-medium transition-colors",
                      active
                        ? "border-primary bg-primary text-primary-foreground"
                        : "border-secondary bg-background text-muted-foreground hover:border-primary/30 hover:text-primary"
                    )}
                  >
                    {category.label} ({count})
                  </button>
                );
              })}
            </div>
          </div>

          {/* Article rows */}
          <ul className="grid min-w-0 gap-3">
            {filteredArticles.map((article) => (
              <li
                key={article.id}
                className="flex min-w-0 flex-col gap-3 rounded-xl border border-secondary bg-surface-raised p-3.5 transition-all hover:border-primary/25 hover:shadow-xs xl:flex-row xl:items-center xl:gap-4"
              >
                <div className="flex min-w-0 flex-1 items-center gap-3.5">
                  <ArticleRowThumb src={article.image.src} alt={article.image.alt || article.title} />
                  <div className="min-w-0 flex-1">
                    <div className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                      <button
                        type="button"
                        onClick={() => setEditingArticle(article)}
                        className="line-clamp-1 min-w-0 cursor-pointer text-left font-heading text-lg font-semibold leading-snug text-foreground hover:text-primary"
                      >
                        {article.title}
                      </button>
                      {article.featured && (
                        <Badge
                          variant="outline"
                          className="inline-flex shrink-0 items-center gap-1 border-electric/25 bg-electric-subtle px-2 py-0.5 text-[11px] font-medium text-electric"
                        >
                          <Star aria-hidden className="h-3 w-3 shrink-0 fill-electric text-electric" />
                          <span>Featured</span>
                        </Badge>
                      )}
                    </div>
                    <p className="mt-0.5 truncate type-small text-muted-foreground">
                      {categoryLabel(article.category)} · {formatPublicationDate(article.publicationDate)} ·{" "}
                      {article.readingTimeMinutes} min read · Order #{article.displayOrder}
                    </p>
                  </div>
                </div>

                <div className="flex shrink-0 items-center justify-between gap-2 border-t border-secondary/60 pt-2.5 xl:justify-end xl:border-t-0 xl:pt-0">
                  <Badge
                    variant="outline"
                    className={cn(
                      "px-2.5 py-0.5 text-xs font-medium",
                      article.status === "published"
                        ? "border-primary/15 bg-primary/10 text-primary"
                        : "border-secondary bg-secondary text-foreground/75"
                    )}
                  >
                    {article.status === "published" ? "Published" : "Draft"}
                  </Badge>

                  <div className="flex items-center gap-1">
                    {article.status === "published" && (
                      <a
                        href={`/blogs/${article.slug}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={`View live article: ${article.title}`}
                        title="Open live article"
                        className={buttonVariants({
                          variant: "ghost",
                          size: "icon-sm",
                          className: "text-muted-foreground hover:bg-secondary/70 hover:text-primary",
                        })}
                      >
                        <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
                      </a>
                    )}
                    <Button
                      type="button"
                      variant="outline"
                      size="sm"
                      onClick={() => setEditingArticle(article)}
                      className="inline-flex items-center justify-center gap-2"
                    >
                      <Pencil aria-hidden className="h-4 w-4 shrink-0" />
                      <span>Edit</span>
                    </Button>
                    <DeleteRecordButton
                      id={article.id}
                      name={article.title}
                      remove={deleteArticle}
                      compact
                    />
                  </div>
                </div>
              </li>
            ))}

            {filteredArticles.length === 0 && (
              <li className="rounded-xl border border-dashed border-secondary bg-surface-raised p-10 text-center">
                <p className="font-heading text-lg font-semibold text-foreground">No matching articles</p>
                <p className="mt-1 text-sm text-muted-foreground">
                  {articles.length === 0
                    ? "Create your first article to publish editorial guides."
                    : "Try clearing your search term or selecting another category."}
                </p>
                {(searchQuery || categoryFilter !== "all") && (
                  <button
                    type="button"
                    onClick={() => {
                      setSearchQuery("");
                      setCategoryFilter("all");
                    }}
                    className={buttonVariants({
                      variant: "outline",
                      size: "sm",
                      className: "mt-4 inline-flex items-center gap-2",
                    })}
                  >
                    <X aria-hidden className="h-4 w-4 shrink-0" />
                    <span>Clear Filters</span>
                  </button>
                )}
              </li>
            )}
          </ul>
        </div>
        )
      )}

      {activeId === "header" && (
        <>
          <ViewField label="Banner heading" value={value.banner.heading} as="heading" />
          <ViewField label="Banner lead" value={value.banner.lead} as="body" />
          <ViewDivider title="Introduction" />
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.eyebrow} />
            <ViewField label="Heading" value={value.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.lead} as="body" />
          <ViewDivider title="SEO metadata" />
          <ViewField label="SEO title" value={value.seo.title} />
          <ViewField label="SEO description" value={value.seo.description} as="body" />
        </>
      )}

      {activeId === "labels" && (
        <>
          <ViewGrid>
            <ViewField label="Featured label" value={value.featuredLabel} />
            <ViewField label="Library eyebrow" value={value.libraryEyebrow} />
            <ViewField label="Latest heading" value={value.latestHeading} as="heading" />
            <ViewField label="All categories label" value={value.allCategoriesLabel} />
            <ViewField label="Read more label" value={value.readMoreLabel} />
            <ViewField label="Load more button" value={value.loadMoreLabel} />
          </ViewGrid>
          <ViewDivider title="Closing CTA strip" />
          <ViewField label="Closing heading" value={value.closingHeading} as="heading" />
          <ViewField label="Closing description" value={value.closingDescription} as="body" />
          <ViewGrid>
            <ViewField
              label="Primary button"
              value={
                value.closingPrimaryAction
                  ? `${value.closingPrimaryAction.label} (${value.closingPrimaryAction.href})`
                  : undefined
              }
            />
            <ViewField
              label="Secondary button"
              value={
                value.closingSecondaryAction
                  ? `${value.closingSecondaryAction.label} (${value.closingSecondaryAction.href})`
                  : undefined
              }
            />
          </ViewGrid>
          <ViewDivider title="Empty state" />
          <ViewField label="Empty heading" value={value.emptyHeading} as="heading" />
          <ViewField label="Empty lead" value={value.emptyLead} as="body" />
        </>
      )}

      {activeId === "categories" && (
        <ViewGrid>
          {value.categories.map((category) => (
            <ViewField key={category.id} label={category.id} value={category.label} />
          ))}
        </ViewGrid>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => {
        setEditingArticle(null);
        setActiveId(id as BlogsSectionId);
      }}
      dirty={dirty}
      pending={pending}
      status={status}
      hideEditButton={activeId === "articles"}
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      view={viewContent}
    >
      {activeId === "header" && (
        <>
          <TextField
            label="Banner heading"
            value={value.banner.heading}
            onChange={(v) => update((d) => void (d.banner.heading = v))}
            required
          />
          <TextAreaField
            label="Banner lead"
            value={value.banner.lead}
            onChange={(v) => update((d) => void (d.banner.lead = v))}
            rows={2}
            required
          />
          <CanvasDivider title="Introduction" />
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.eyebrow}
              onChange={(v) => update((d) => void (d.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.heading}
              onChange={(v) => update((d) => void (d.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.lead}
            onChange={(v) => update((d) => void (d.lead = v))}
            rows={2}
            required
          />
          <CanvasDivider title="SEO metadata" />
          <TextField
            label="SEO title"
            value={value.seo.title}
            onChange={(v) => update((d) => void (d.seo.title = v))}
            required
          />
          <TextAreaField
            label="SEO description"
            value={value.seo.description}
            onChange={(v) => update((d) => void (d.seo.description = v))}
            rows={2}
            required
          />
        </>
      )}

      {activeId === "labels" && (
        <>
          <FieldGrid>
            <TextField
              label="Featured label"
              value={value.featuredLabel}
              onChange={(v) => update((d) => void (d.featuredLabel = v))}
              required
            />
            <TextField
              label="Library eyebrow"
              value={value.libraryEyebrow}
              onChange={(v) => update((d) => void (d.libraryEyebrow = v))}
              required
            />
            <TextField
              label="Latest heading"
              value={value.latestHeading}
              onChange={(v) => update((d) => void (d.latestHeading = v))}
              required
            />
            <TextField
              label="All categories label"
              value={value.allCategoriesLabel}
              onChange={(v) => update((d) => void (d.allCategoriesLabel = v))}
              required
            />
            <TextField
              label="Read more label"
              value={value.readMoreLabel}
              onChange={(v) => update((d) => void (d.readMoreLabel = v))}
              required
            />
            <TextField
              label="Load more button"
              value={value.loadMoreLabel}
              onChange={(v) => update((d) => void (d.loadMoreLabel = v))}
              required
            />
          </FieldGrid>
          <CanvasDivider title="Closing CTA strip" />
          <TextField
            label="Closing heading"
            value={value.closingHeading}
            onChange={(v) => update((d) => void (d.closingHeading = v))}
            required
          />
          <TextAreaField
            label="Closing description"
            value={value.closingDescription}
            onChange={(v) => update((d) => void (d.closingDescription = v))}
            rows={2}
            required
          />
          <FieldGrid>
            <TextField
              label="Primary button label"
              value={value.closingPrimaryAction?.label}
              onChange={(label) =>
                update((d) => {
                  d.closingPrimaryAction = {
                    label,
                    href: d.closingPrimaryAction?.href ?? "/contact",
                  };
                })
              }
              required
            />
            <TextField
              label="Primary button link"
              value={value.closingPrimaryAction?.href}
              onChange={(href) =>
                update((d) => {
                  d.closingPrimaryAction = {
                    label: d.closingPrimaryAction?.label ?? "Enquire Now",
                    href,
                  };
                })
              }
              required
            />
            <TextField
              label="Secondary button label"
              value={value.closingSecondaryAction?.label}
              onChange={(label) =>
                update((d) => {
                  d.closingSecondaryAction = {
                    label,
                    href: d.closingSecondaryAction?.href ?? "/projects",
                  };
                })
              }
              required
            />
            <TextField
              label="Secondary button link"
              value={value.closingSecondaryAction?.href}
              onChange={(href) =>
                update((d) => {
                  d.closingSecondaryAction = {
                    label: d.closingSecondaryAction?.label ?? "View Projects",
                    href,
                  };
                })
              }
              required
            />
          </FieldGrid>
          <CanvasDivider title="Empty state" />
          <TextField
            label="Empty heading"
            value={value.emptyHeading}
            onChange={(v) => update((d) => void (d.emptyHeading = v))}
            required
          />
          <TextAreaField
            label="Empty lead"
            value={value.emptyLead}
            onChange={(v) => update((d) => void (d.emptyLead = v))}
            rows={2}
            required
          />
        </>
      )}

      {activeId === "categories" && (
        <FieldGrid>
          {value.categories.map((category, index) => (
            <TextField
              key={category.id}
              label={category.id}
              value={category.label}
              onChange={(label) => update((d) => void (d.categories[index].label = label))}
              required
            />
          ))}
        </FieldGrid>
      )}
    </SectionEditorShell>
  );
}
