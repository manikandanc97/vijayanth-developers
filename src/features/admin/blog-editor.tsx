"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import {
  ArrowDown,
  ArrowUp,
  CheckCircle2,
  ChevronDown,
  ChevronUp,
  ExternalLink,
  Lightbulb,
  Plus,
  Trash2,
} from "lucide-react";
import { Button, buttonVariants } from "@/components/ui/button";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import {
  FieldGrid,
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
import type { BlogArticleInput, BlogCategoryInput } from "@/types/admin";
import type { BlogArticleSection, BlogChecklistItem } from "@/types/content";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft (hidden)" },
  { value: "published", label: "Published" },
] as const;

type BlogSectionId = "details" | "content";

type PendingDelete =
  | { kind: "section"; index: number; label: string }
  | { kind: "checklist"; sectionIndex: number; itemIndex: number; label: string }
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
  const [expandedChecklist, setExpandedChecklist] = useState<Record<number, boolean>>({});
  const [pendingDelete, setPendingDelete] = useState<PendingDelete>(null);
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
    if (!pendingDelete) return;
    if (pendingDelete.kind === "section") {
      update((d) => {
        const current = d.sections ?? [];
        d.sections = current.filter((_, i) => i !== pendingDelete.index);
      });
    } else {
      update((d) => {
        const current = d.sections ?? [];
        const section = current[pendingDelete.sectionIndex];
        if (!section?.checklistItems) return;
        section.checklistItems = section.checklistItems.filter((_, i) => i !== pendingDelete.itemIndex);
      });
    }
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
              <SelectField
                label="Status"
                value={value.status}
                options={STATUS_OPTIONS}
                onChange={(v) => update((d) => void (d.status = v ?? "draft"))}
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
            <TextAreaField
              label="Intro Paragraph"
              value={value.introParagraph ?? ""}
              onChange={(v) => update((d) => void (d.introParagraph = v))}
              rows={3}
              hint="Opening lead paragraph shown directly below the hero image."
            />

            <div className="space-y-4">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <h3 className="font-heading text-lg font-semibold text-foreground">
                  Sections ({articleSections.length})
                </h3>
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
                  className="inline-flex items-center gap-2"
                >
                  <Plus aria-hidden className="h-4 w-4 shrink-0" />
                  <span>Add Section</span>
                </Button>
              </div>

              {articleSections.map((section, sectionIdx) => {
                const checklist: BlogChecklistItem[] = section.checklistItems ?? [];
                const isChecklistOpen =
                  expandedChecklist[sectionIdx] ?? checklist.length > 0;

                return (
                  <div
                    key={`edit-section-${sectionIdx}`}
                    className="space-y-4 rounded-xl border border-secondary bg-surface-raised p-5"
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-secondary pb-3">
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

                    {/* Optional collapsible checklist points */}
                    <div className="rounded-lg border border-secondary/80 bg-background">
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
                              key={`sec-${sectionIdx}-pt-${itemIdx}`}
                              className="space-y-3 rounded-lg border border-secondary bg-surface-raised p-3.5"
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
                <p className="rounded-xl border border-dashed border-secondary bg-surface-raised p-6 text-center text-sm text-muted-foreground">
                  No sections added yet. Click &ldquo;Add Section&rdquo; to start writing.
                </p>
              )}
            </div>

            {/* Single optional Key Takeaway textarea */}
            <div className="space-y-2 border-t border-secondary pt-5">
              <TextAreaField
                label="Key Takeaway (optional)"
                value={value.keyTakeaway?.text ?? ""}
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
                hint="Leave blank to hide the takeaway callout box on the public article page."
              />
            </div>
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
          pendingDelete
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
