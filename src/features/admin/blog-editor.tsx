"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCircle2, ExternalLink, Lightbulb } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  SelectField,
  TextAreaField,
  TextField,
  useEditor,
  type SaveAction,
} from "@/components/admin/form-kit";
import {
  FlatImageField,
  FlatToggleField,
  SectionEditorShell,
  type EditorSectionMeta,
} from "@/components/admin/section-editor-shell";
import {
  ViewDivider,
  ViewField,
  ViewGrid,
  ViewImage,
  ViewStatusPill,
} from "@/components/admin/section-view";
import {
  applyPendingBlogSectionDelete,
  BlogArticleContentFields,
  BlogStatusSelectField,
  type PendingBlogDelete,
} from "@/features/admin/blog-article-fields";
import type { BlogArticleInput, BlogCategoryInput } from "@/types/admin";
import type { BlogArticleSection } from "@/types/content";

type BlogSectionId = "details" | "content";

export function BlogEditor({
  initial,
  categories,
  save,
}: {
  initial: BlogArticleInput;
  categories: BlogCategoryInput[];
  save: SaveAction<BlogArticleInput, string>;
}) {
  const router = useRouter();
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<BlogSectionId>("details");
  const [pendingDelete, setPendingDelete] = useState<PendingBlogDelete>(null);
  const isNew = !initial.id;

  const categoryLabel = (id: string) =>
    categories.find((c) => c.id === id)?.label ?? id;

  const articleSections: BlogArticleSection[] = value.sections ?? [];

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "details",
      label: "Article Details",
      description: "Title, category, short summary, cover image, and publishing status.",
    },
    {
      id: "content",
      label: "Article Content",
      description: "Intro paragraph, structured sections with optional checklist points, and key takeaway.",
      count: articleSections.length,
    },
  ];

  const headerExtra =
    !isNew && value.status === "published" ? (
      <div className="flex items-center justify-end">
        <a
          href={`/blogs/${value.slug}`}
          target="_blank"
          rel="noopener noreferrer"
          className={buttonVariants({
            variant: "outline",
            size: "sm",
            className: "inline-flex items-center justify-center gap-2",
          })}
        >
          View live article <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
        </a>
      </div>
    ) : null;

  const handleConfirmDelete = () => {
    if (!pendingDelete || pendingDelete.kind === "article") return;
    update((d) => applyPendingBlogSectionDelete(d, pendingDelete));
    setPendingDelete(null);
  };

  const viewContent = (
    <>
      {activeId === "details" && (
        <>
          <ViewField label="Title" value={value.title} as="heading" />
          <ViewGrid columns={3}>
            <ViewField label="Category" value={categoryLabel(value.category)} />
            <ViewStatusPill
              label="Status"
              checked={value.status === "published"}
              onLabel="Published"
              offLabel="Draft"
            />
            <ViewField label="Publication date" value={value.publicationDate} />
          </ViewGrid>
          <ViewStatusPill
            label="Featured article"
            checked={value.featured}
            onLabel="Featured on Blogs page"
            offLabel="Standard article"
          />
          <ViewField label="Short summary (excerpt)" value={value.excerpt} as="body" />
          <ViewImage label="Cover image" value={value.image} />
        </>
      )}

      {activeId === "content" && (
        <div className="min-w-0 space-y-6">
          <ViewField label="Intro paragraph" value={value.introParagraph || "—"} as="body" />

          <ViewDivider title={`Sections (${articleSections.length})`} />

          {articleSections.length === 0 ? (
            <p className="rounded-xl border border-dashed border-secondary bg-surface-raised p-6 text-sm text-muted-foreground">
              No sections yet. Click &ldquo;Edit Section&rdquo; to add your article content.
            </p>
          ) : (
            <div className="space-y-4">
              {articleSections.map((section, idx) => (
                <div
                  key={`${section.id}-${idx}`}
                  className="rounded-xl border border-secondary bg-surface-raised p-5"
                >
                  <p className="text-xs font-semibold uppercase tracking-wider text-primary/60">
                    Section {idx + 1}
                  </p>
                  <h3 className="mt-1 font-heading text-lg font-semibold text-foreground">
                    {section.heading || "Untitled section"}
                  </h3>
                  <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-muted-foreground">
                    {section.body}
                  </p>

                  {section.checklistItems && section.checklistItems.length > 0 && (
                    <div className="mt-4 grid gap-3 sm:grid-cols-2">
                      {section.checklistItems.map((item, itemIdx) => (
                        <div
                          key={itemIdx}
                          className="rounded-lg border border-secondary bg-background p-3.5"
                        >
                          <p className="flex items-start gap-2 text-sm font-semibold text-foreground">
                            <CheckCircle2 aria-hidden className="mt-0.5 h-4 w-4 shrink-0 text-primary" />
                            <span>{item.title}</span>
                          </p>
                          <p className="mt-1 pl-6 text-xs leading-relaxed text-muted-foreground">
                            {item.description}
                          </p>
                        </div>
                      ))}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}

          {value.keyTakeaway?.text && (
            <>
              <ViewDivider title="Key takeaway" />
              <div className="rounded-r-xl border-l-4 border-primary bg-secondary/45 p-5">
                <p className="inline-flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-primary">
                  <Lightbulb aria-hidden className="h-4 w-4 shrink-0" />
                  {value.keyTakeaway.label || "Key Takeaway"}
                </p>
                <p className="mt-2 text-sm leading-relaxed text-foreground/85">
                  {value.keyTakeaway.text}
                </p>
              </div>
            </>
          )}
        </div>
      )}
    </>
  );

  return (
    <>
      <SectionEditorShell
        sections={sections}
        activeId={activeId}
        onSelect={(id) => setActiveId(id as BlogSectionId)}
        dirty={dirty || isNew}
        pending={pending}
        status={status}
        defaultEditing={isNew}
        saveLabel={isNew ? "Publish / Save Article" : "Save Changes"}
        onSave={(onDone, sectionLabel) =>
          submit(
            (result) => {
              onDone?.();
              if (isNew && result.data) router.replace(`/admin/blogs/${result.data}`);
            },
            { sectionLabel: isNew ? undefined : sectionLabel }
          )
        }
        onCancel={reset}
        onClearStatus={clearStatus}
        headerExtra={headerExtra}
        view={viewContent}
      >
        {activeId === "details" && (
          <div className="min-w-0 space-y-5">
            <TextField
              label="Title"
              value={value.title}
              onChange={(v) => update((d) => void (d.title = v))}
              required
            />

            <SelectField
              label="Category"
              value={value.category}
              options={categories.map((category) => ({ value: category.id, label: category.label }))}
              onChange={(v) => update((d) => void (d.category = v ?? d.category))}
            />

            <TextAreaField
              label="Short Summary (Excerpt)"
              value={value.excerpt}
              onChange={(v) => update((d) => void (d.excerpt = v))}
              rows={3}
              required
              hint="Shown on article cards, header, and search previews."
            />

            <FlatImageField
              label="Cover Image"
              value={value.image}
              onChange={(v) => update((d) => void (d.image = v))}
            />

            <div className="grid gap-4 rounded-xl border border-secondary bg-surface-raised p-4 sm:grid-cols-3 sm:items-end">
              <BlogStatusSelectField
                value={value.status}
                fallback="draft"
                onChange={(next) => update((d) => void (d.status = next))}
              />
              <TextField
                label="Publication Date"
                type="date"
                value={value.publicationDate}
                onChange={(v) => update((d) => void (d.publicationDate = v))}
              />
              <div className="sm:pb-0.5">
                <FlatToggleField
                  label="Featured Article"
                  description="Show first on /blogs"
                  checked={value.featured}
                  onChange={(v) => update((d) => void (d.featured = v))}
                />
              </div>
            </div>
          </div>
        )}

        {activeId === "content" && (
          <div className="min-w-0 space-y-6">
            <BlogArticleContentFields
              value={value}
              update={update}
              onRequestDelete={setPendingDelete}
              variant="canvas"
              introHint="Opening lead paragraph shown directly below the hero image."
              takeawayHint="Leave blank to hide the takeaway callout box on the public article page."
            />
          </div>
        )}
      </SectionEditorShell>

      <ConfirmDialog
        open={Boolean(pendingDelete)}
        onOpenChange={(open) => {
          if (!open) setPendingDelete(null);
        }}
        title={pendingDelete?.kind === "section" ? "Remove section?" : "Remove checklist point?"}
        description={
          pendingDelete && pendingDelete.kind !== "article"
            ? `“${pendingDelete.label}” will be removed from this draft. Click Save Changes to update the live site.`
            : ""
        }
        confirmLabel="Remove"
        variant="destructive"
        onConfirm={handleConfirmDelete}
      />
    </>
  );
}
