"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { ArrowLeft, ExternalLink, Plus, Trash2 } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";
import { Button, buttonVariants } from "@/components/ui/button";
import { AdminStickyActionBar } from "@/components/admin/admin-sticky-action-bar";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  SelectField,
  TextAreaField,
  TextField,
  type SaveAction,
} from "@/components/admin/form-kit";
import {
  FlatImageField,
  FlatToggleField,
} from "@/components/admin/section-editor-shell";
import {
  applyPendingBlogSectionDelete,
  BlogArticleContentFields,
  BlogStatusSelectField,
  type PendingBlogDelete,
} from "@/features/admin/blog-article-fields";
import { cn } from "@/lib/utils";
import type { ActionResult, BlogArticleInput, BlogCategoryInput } from "@/types/admin";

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
  const [pendingDelete, setPendingDelete] = useState<PendingBlogDelete>(null);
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

    update((d) => applyPendingBlogSectionDelete(d, pendingDelete));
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
          <BlogStatusSelectField
            value={draft.status}
            fallback="published"
            onChange={(next) => update((d) => void (d.status = next))}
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
            disabled={(draft.sections?.length ?? 0) >= 20}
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

        <BlogArticleContentFields
          value={draft}
          update={update}
          onRequestDelete={setPendingDelete}
          variant="card"
          showAddHeader={false}
          introHint="Highlighted opening paragraph displayed above the first section."
          takeawayHint="Optional callout box at the bottom of the article. Leave blank to hide it."
        />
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
