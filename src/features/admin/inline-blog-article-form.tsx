"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowLeft,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Plus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { AdminStickyActionBar } from "@/components/admin/admin-sticky-action-bar";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  FieldGrid,
  SelectField,
  TextAreaField,
  TextField,
  type SaveAction,
} from "@/components/admin/form-kit";
import {
  FlatImageField,
  FlatToggleField,
} from "@/components/admin/section-editor-shell";
import { cn } from "@/lib/utils";
import type { ActionResult, BlogArticleInput, BlogCategoryInput } from "@/types/admin";
import type { BlogArticleSection, BlogChecklistItem } from "@/types/content";

const STATUS_OPTIONS = [
  { value: "published", label: "Published" },
  { value: "draft", label: "Draft (hidden)" },
] as const;

type PendingDelete =
  | { kind: "section"; index: number; label: string }
  | { kind: "checklist"; sectionIndex: number; itemIndex: number; label: string }
  | { kind: "article" }
  | null;

function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

function moveItem<T>(items: T[], from: number, to: number): T[] {
  if (to < 0 || to >= items.length || from === to) return items;
  const next = [...items];
  const [moved] = next.splice(from, 1);
  next.splice(to, 0, moved);
  return next;
}

export function InlineBlogArticleForm({
  initial,
  categories,
  saveArticle,
  deleteArticle,
  onClose,
  onSaved,
}: {
  initial: BlogArticleInput;
  categories: BlogCategoryInput[];
  saveArticle: SaveAction<BlogArticleInput, string>;
  deleteArticle: (id: string) => Promise<ActionResult<unknown>>;
  onClose: () => void;
  onSaved: () => void;
}) {
  const router = useRouter();
  const isNew = !initial.id;
  const [draft, setDraft] = useState<BlogArticleInput>(() => structuredClone(initial));
  const [dirty, setDirty] = useState(false);
  const [expandedChecklist, setExpandedChecklist] = useState<Record<number, boolean>>({});
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
  const [confirmDiscard, setConfirmDiscard] = useState(false);
  const [pending, startTransition] = useTransition();

  const update = (fn: (next: BlogArticleInput) => void) => {
    setDraft((prev) => {
      const next = structuredClone(prev);
      fn(next);
      return next;
    });
    setDirty(true);
  };

  const articleSections: BlogArticleSection[] = draft.sections ?? [];

  const handleBackOrCancel = () => {
    if (dirty && !pending) {
      setConfirmDiscard(true);
      return;
    }
    onClose();
  };

  const handleSave = () => {
    if (pending) return;
    if (!draft.title.trim()) {
      toast.error("Please enter an article title.");
      return;
    }
    if (!draft.excerpt.trim()) {
      toast.error("Please enter a short summary (excerpt).");
      return;
    }
    if (!draft.image.src.trim()) {
      toast.error("Please add or upload a cover image.");
      return;
    }

    startTransition(async () => {
      const result = await saveArticle(draft);
      if (!result.ok) {
        toast.error(result.error || "Could not save article.");
        return;
      }
      toast.success(isNew ? "Article created and synced." : "Article saved and published.");
      setDirty(false);
      router.refresh();
      onSaved();
    });
  };

  const handleConfirmDelete = () => {
    if (!pendingDelete) return;
    if (pendingDelete.kind === "article") {
      startTransition(async () => {
        const result = await deleteArticle(draft.id);
        setPendingDelete(null);
        if (!result.ok) {
          toast.error(result.error || "Could not delete article.");
          return;
        }
        toast.success(`“${draft.title}” deleted.`);
        router.refresh();
        onSaved();
      });
      return;
    }

    if (pendingDelete.kind === "section") {
      update((d) => {
        d.sections = (d.sections ?? []).filter((_, i) => i !== pendingDelete.index);
      });
    } else {
      update((d) => {
        const section = d.sections?.[pendingDelete.sectionIndex];
        if (!section?.checklistItems) return;
        section.checklistItems = section.checklistItems.filter((_, i) => i !== pendingDelete.itemIndex);
      });
    }
    setPendingDelete(null);
  };

  return (
    <div className="min-w-0 space-y-6 pb-24">
      {/* Unified Inline Sub-Header */}
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-xl border border-secondary bg-surface-raised px-4 py-3">
        <div className="flex min-w-0 items-center gap-3">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={handleBackOrCancel}
            disabled={pending}
            className="inline-flex shrink-0 items-center gap-2 text-primary hover:bg-secondary/70"
          >
            <ArrowLeft aria-hidden className="h-4 w-4 shrink-0" />
            <span>Back to Articles</span>
          </Button>
          <span aria-hidden className="h-5 w-px shrink-0 bg-secondary" />
          <Badge
            variant="outline"
            className={cn(
              "shrink-0 px-2.5 py-0.5 text-xs font-medium",
              isNew
                ? "border-electric/25 bg-electric-subtle text-electric"
                : draft.status === "published"
                  ? "border-primary/15 bg-primary/10 text-primary"
                  : "border-secondary bg-secondary text-foreground/75"
            )}
          >
            {isNew ? "New Article" : draft.status === "published" ? "Published" : "Draft"}
          </Badge>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          {!isNew && draft.status === "published" && draft.slug && (
            <a
              href={`/blogs/${draft.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className={buttonVariants({
                variant: "outline",
                size: "sm",
                className: "inline-flex items-center gap-2",
              })}
            >
              <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">View Live</span>
            </a>
          )}
          {!isNew && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              disabled={pending}
              onClick={() => setPendingDelete({ kind: "article" })}
              className="inline-flex items-center gap-2 text-destructive hover:bg-destructive/10 hover:text-destructive"
            >
              <Trash2 aria-hidden className="h-4 w-4 shrink-0" />
              <span className="hidden sm:inline">Delete</span>
            </Button>
          )}
        </div>
      </div>

      {/* Block 1: Article Essentials */}
      <section className="space-y-5 rounded-xl border border-secondary bg-surface-raised p-5 md:p-6">
        <div className="border-b border-secondary/70 pb-3">
          <h3 className="font-heading text-xl font-semibold text-foreground">
            {isNew ? "New Article Details" : "Article Details"}
          </h3>
          <p className="mt-0.5 type-small text-muted-foreground">
            Slug, reading time, and SEO metadata are generated automatically on save.
          </p>
        </div>

        <TextField
          label="Title"
          value={draft.title}
          onChange={(v) => update((d) => void (d.title = v))}
          required
          hint="Example: What to Look For in a Well-Planned Plot Layout"
        />

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <SelectField
            label="Category"
            value={draft.category}
            options={categories.map((category) => ({ value: category.id, label: category.label }))}
            onChange={(v) => update((d) => void (d.category = v ?? d.category))}
          />
          <SelectField
            label="Status"
            value={draft.status}
            options={STATUS_OPTIONS}
            onChange={(v) => update((d) => void (d.status = v ?? "published"))}
          />
          <TextField
            label="Publication Date"
            type="date"
            value={draft.publicationDate}
            onChange={(v) => update((d) => void (d.publicationDate = v))}
          />
        </div>

        <FlatToggleField
          label="Featured Article"
          description="Highlight this article at the top of the public /blogs page."
          checked={draft.featured}
          onChange={(v) => update((d) => void (d.featured = v))}
        />

        <TextAreaField
          label="Short Summary (Excerpt)"
          value={draft.excerpt}
          onChange={(v) => update((d) => void (d.excerpt = v))}
          rows={3}
          required
          hint="Shown on blog cards, article header, and Google search snippets."
        />

        <FlatImageField
          label="Cover Image"
          value={draft.image}
          onChange={(v) => update((d) => void (d.image = v))}
        />
      </section>

      {/* Block 2: Article Content */}
      <section className="space-y-5 rounded-xl border border-secondary bg-surface-raised p-5 md:p-6">
        <div className="flex flex-wrap items-start justify-between gap-3 border-b border-secondary/70 pb-3">
          <div>
            <h3 className="font-heading text-xl font-semibold text-foreground">Article Content</h3>
            <p className="mt-0.5 type-small text-muted-foreground">
              Add an intro paragraph, sections with optional checklist cards, and a key takeaway.
            </p>
          </div>
          <Button
            type="button"
            variant="outline"
            size="sm"
            disabled={articleSections.length >= 20}
            onClick={() =>
              update((d) => {
                const nextIndex = (d.sections?.length ?? 0) + 1;
                d.sections = [
                  ...(d.sections ?? []),
                  { id: `section-${nextIndex}`, heading: "", body: "", checklistItems: [] },
                ];
              })
            }
            className="inline-flex shrink-0 items-center gap-2"
          >
            <Plus aria-hidden className="h-4 w-4 shrink-0" />
            <span>Add Section</span>
          </Button>
        </div>

        <TextAreaField
          label="Intro Paragraph"
          value={draft.introParagraph ?? ""}
          onChange={(v) => update((d) => void (d.introParagraph = v))}
          rows={3}
          hint="Highlighted opening paragraph displayed above the first section."
        />

        <div className="space-y-4">
          {articleSections.map((section, sectionIdx) => {
            const checklist: BlogChecklistItem[] = section.checklistItems ?? [];
            const isChecklistOpen = expandedChecklist[sectionIdx] ?? checklist.length > 0;

            return (
              <div
                key={`inline-sec-${sectionIdx}`}
                className="space-y-4 rounded-xl border border-secondary bg-background p-4 md:p-5"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-secondary/70 pb-2.5">
                  <p className="text-sm font-semibold text-primary">Section {sectionIdx + 1}</p>
                  <div className="flex items-center gap-1">
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={sectionIdx === 0}
                      aria-label={`Move section ${sectionIdx + 1} up`}
                      onClick={() =>
                        update((d) => {
                          d.sections = moveItem(d.sections ?? [], sectionIdx, sectionIdx - 1);
                        })
                      }
                    >
                      <ArrowUp aria-hidden className="h-4 w-4 shrink-0" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      disabled={sectionIdx === articleSections.length - 1}
                      aria-label={`Move section ${sectionIdx + 1} down`}
                      onClick={() =>
                        update((d) => {
                          d.sections = moveItem(d.sections ?? [], sectionIdx, sectionIdx + 1);
                        })
                      }
                    >
                      <ArrowDown aria-hidden className="h-4 w-4 shrink-0" />
                    </Button>
                    <Button
                      type="button"
                      variant="ghost"
                      size="icon-sm"
                      aria-label={`Remove section ${sectionIdx + 1}`}
                      onClick={() =>
                        setPendingDelete({
                          kind: "section",
                          index: sectionIdx,
                          label: section.heading || `Section ${sectionIdx + 1}`,
                        })
                      }
                      className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                    >
                      <Trash2 aria-hidden className="h-4 w-4 shrink-0" />
                    </Button>
                  </div>
                </div>

                <TextField
                  label="Heading"
                  value={section.heading}
                  onChange={(heading) =>
                    update((d) => {
                      const target = d.sections?.[sectionIdx];
                      if (!target) return;
                      target.heading = heading;
                      target.id = slugifyHeading(heading) || `section-${sectionIdx + 1}`;
                    })
                  }
                  required
                />

                <TextAreaField
                  label="Body"
                  value={section.body}
                  onChange={(body) =>
                    update((d) => {
                      const target = d.sections?.[sectionIdx];
                      if (target) target.body = body;
                    })
                  }
                  rows={4}
                  required
                />

                {/* Optional collapsible Checklist Points */}
                <div className="rounded-lg border border-secondary bg-surface-raised">
                  <button
                    type="button"
                    onClick={() =>
                      setExpandedChecklist((prev) => ({
                        ...prev,
                        [sectionIdx]: !isChecklistOpen,
                      }))
                    }
                    className="flex w-full cursor-pointer items-center justify-between gap-2 px-4 py-2.5 text-left text-sm font-medium text-foreground"
                  >
                    <span>
                      Checklist Points {checklist.length > 0 ? `(${checklist.length})` : "(optional)"}
                    </span>
                    {isChecklistOpen ? (
                      <ChevronUp aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
                    ) : (
                      <ChevronDown aria-hidden className="h-4 w-4 shrink-0 text-muted-foreground" />
                    )}
                  </button>

                  {isChecklistOpen && (
                    <div className="space-y-3 border-t border-secondary/70 p-4">
                      {checklist.map((item, itemIdx) => (
                        <div
                          key={`inline-pt-${sectionIdx}-${itemIdx}`}
                          className="space-y-3 rounded-lg border border-secondary bg-background p-3.5"
                        >
                          <div className="flex items-center justify-between gap-2">
                            <span className="text-xs font-semibold uppercase tracking-wider text-primary/70">
                              Point {itemIdx + 1}
                            </span>
                            <Button
                              type="button"
                              variant="ghost"
                              size="icon-sm"
                              aria-label={`Remove point ${itemIdx + 1}`}
                              onClick={() =>
                                setPendingDelete({
                                  kind: "checklist",
                                  sectionIndex: sectionIdx,
                                  itemIndex: itemIdx,
                                  label: item.title || `Point ${itemIdx + 1}`,
                                })
                              }
                              className="text-destructive hover:bg-destructive/10 hover:text-destructive"
                            >
                              <Trash2 aria-hidden className="h-4 w-4 shrink-0" />
                            </Button>
                          </div>
                          <FieldGrid>
                            <TextField
                              label="Title"
                              value={item.title}
                              onChange={(title) =>
                                update((d) => {
                                  const target = d.sections?.[sectionIdx]?.checklistItems?.[itemIdx];
                                  if (target) target.title = title;
                                })
                              }
                              required
                            />
                            <TextField
                              label="Description"
                              value={item.description}
                              onChange={(description) =>
                                update((d) => {
                                  const target = d.sections?.[sectionIdx]?.checklistItems?.[itemIdx];
                                  if (target) target.description = description;
                                })
                              }
                              required
                            />
                          </FieldGrid>
                        </div>
                      ))}

                      <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        disabled={checklist.length >= 12}
                        onClick={() => {
                          setExpandedChecklist((prev) => ({ ...prev, [sectionIdx]: true }));
                          update((d) => {
                            const target = d.sections?.[sectionIdx];
                            if (!target) return;
                            target.checklistItems = [
                              ...(target.checklistItems ?? []),
                              { title: "", description: "" },
                            ];
                          });
                        }}
                        className="inline-flex items-center gap-2"
                      >
                        <Plus aria-hidden className="h-4 w-4 shrink-0" />
                        <span>Add Checklist Point</span>
                      </Button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}

          {articleSections.length === 0 && (
            <div className="rounded-xl border border-dashed border-secondary bg-background p-6 text-center">
              <p className="text-sm text-muted-foreground">
                No sections yet. Click &ldquo;Add Section&rdquo; above to structure your article.
              </p>
            </div>
          )}
        </div>

        <div className="border-t border-secondary/70 pt-5">
          <TextAreaField
            label="Key Takeaway (optional)"
            value={draft.keyTakeaway?.text ?? ""}
            onChange={(text) =>
              update((d) => {
                if (!text.trim()) {
                  d.keyTakeaway = undefined;
                } else {
                  d.keyTakeaway = {
                    label: d.keyTakeaway?.label || "Key Takeaway",
                    ...(d.keyTakeaway?.heading ? { heading: d.keyTakeaway.heading } : {}),
                    text,
                  };
                }
              })
            }
            rows={3}
            hint="Optional callout box at the bottom of the article. Leave blank to hide it."
          />
        </div>
      </section>

      {/* Shared viewport-pinned bottom action bar */}
      <AdminStickyActionBar
        label={draft.title.trim() || (isNew ? "New Article" : "Edit Article")}
        dirty={dirty}
        pending={pending}
        saveLabel={isNew ? "Create Article" : "Save Article"}
        allowSaveWhenClean={isNew}
        onSave={handleSave}
        onCancel={handleBackOrCancel}
      />

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={
          pendingDelete?.kind === "article"
            ? `Delete “${draft.title}”?`
            : pendingDelete?.kind === "section"
              ? "Remove section?"
              : "Remove checklist point?"
        }
        description={
          pendingDelete?.kind === "article"
            ? "This removes the article from the live website and cannot be undone."
            : pendingDelete
              ? `“${pendingDelete.label}” will be removed from this draft. Click Save Article to apply.`
              : ""
        }
        confirmLabel={pendingDelete?.kind === "article" ? "Delete Article" : "Remove"}
        variant="destructive"
        pending={pending}
        onConfirm={handleConfirmDelete}
      />

      <ConfirmDialog
        open={confirmDiscard}
        onOpenChange={setConfirmDiscard}
        title="Discard unsaved changes?"
        description="You have unsaved edits in this article. Going back will discard them."
        confirmLabel="Discard"
        variant="destructive"
        onConfirm={() => {
          setConfirmDiscard(false);
          setDirty(false);
          onClose();
        }}
      />
    </div>
  );
}
