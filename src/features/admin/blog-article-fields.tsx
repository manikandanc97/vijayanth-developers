"use client";

import { useState } from "react";
import {
  ArrowDown,
  ArrowUp,
  ChevronDown,
  ChevronUp,
  Plus,
  Trash2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  FieldGrid,
  SelectField,
  TextAreaField,
  TextField,
} from "@/components/admin/form-kit";
import { cn, moveItem } from "@/lib/utils";
import type { BlogArticleInput } from "@/types/admin";
import type { BlogArticleSection, BlogChecklistItem } from "@/types/content";

export const BLOG_STATUS_OPTIONS = [
  { value: "draft", label: "Draft (hidden)" },
  { value: "published", label: "Published" },
] as const;

export type PendingBlogDelete =
  | { kind: "section"; index: number; label: string }
  | { kind: "checklist"; sectionIndex: number; itemIndex: number; label: string }
  | { kind: "article" }
  | null;

export function slugifyHeading(value: string): string {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 100);
}

/** Mutates a draft article to remove a pending section or checklist item. */
export function applyPendingBlogSectionDelete(
  draft: BlogArticleInput,
  pending: Exclude<PendingBlogDelete, null | { kind: "article" }>
) {
  if (pending.kind === "section") {
    draft.sections = (draft.sections ?? []).filter((_, i) => i !== pending.index);
    return;
  }
  const section = draft.sections?.[pending.sectionIndex];
  if (!section?.checklistItems) return;
  section.checklistItems = section.checklistItems.filter((_, i) => i !== pending.itemIndex);
}

export function BlogArticleContentFields({
  value,
  update,
  onRequestDelete,
  variant = "canvas",
  introHint,
  takeawayHint,
  showAddHeader = true,
}: {
  value: BlogArticleInput;
  update: (mutate: (draft: BlogArticleInput) => void) => void;
  onRequestDelete: (target: Exclude<PendingBlogDelete, null | { kind: "article" }>) => void;
  variant?: "canvas" | "card";
  introHint: string;
  takeawayHint: string;
  showAddHeader?: boolean;
}) {
  const [expandedChecklist, setExpandedChecklist] = useState<Record<number, boolean>>({});
  const articleSections: BlogArticleSection[] = value.sections ?? [];
  const isCard = variant === "card";

  const addSection = () =>
    update((d) => {
      const nextIndex = (d.sections?.length ?? 0) + 1;
      d.sections = [
        ...(d.sections ?? []),
        { id: `section-${nextIndex}`, heading: "", body: "", checklistItems: [] },
      ];
    });

  return (
    <>
      <TextAreaField
        label="Intro Paragraph"
        value={value.introParagraph ?? ""}
        onChange={(v) => update((d) => void (d.introParagraph = v))}
        rows={3}
        hint={introHint}
      />

      <div className="space-y-4">
        {showAddHeader && (
          <div className="flex flex-wrap items-center justify-between gap-2">
            <h3 className="font-heading text-lg font-semibold text-foreground">
              Sections ({articleSections.length})
            </h3>
            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={articleSections.length >= 20}
              onClick={addSection}
              className="inline-flex items-center gap-2"
            >
              <Plus aria-hidden className="h-4 w-4 shrink-0" />
              <span>Add Section</span>
            </Button>
          </div>
        )}

        {articleSections.map((section, sectionIdx) => {
          const checklist: BlogChecklistItem[] = section.checklistItems ?? [];
          const isChecklistOpen = expandedChecklist[sectionIdx] ?? checklist.length > 0;

          return (
            <div
              key={`blog-section-${sectionIdx}`}
              className={cn(
                "space-y-4 rounded-xl border border-secondary",
                isCard ? "bg-background p-4 md:p-5" : "bg-surface-raised p-5"
              )}
            >
              <div
                className={cn(
                  "flex flex-wrap items-center justify-between gap-2 border-b",
                  isCard ? "border-secondary/70 pb-2.5" : "border-secondary pb-3"
                )}
              >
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
                      onRequestDelete({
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

              <div
                className={cn(
                  "rounded-lg border",
                  isCard ? "border-secondary bg-surface-raised" : "border-secondary/80 bg-background"
                )}
              >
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
                        className={cn(
                          "space-y-3 rounded-lg border border-secondary p-3.5",
                          isCard ? "bg-background" : "bg-surface-raised"
                        )}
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
                              onRequestDelete({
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
          <p
            className={cn(
              "rounded-xl border border-dashed border-secondary p-6 text-center text-sm text-muted-foreground",
              isCard ? "bg-background" : "bg-surface-raised"
            )}
          >
            {isCard
              ? "No sections yet. Click “Add Section” above to structure your article."
              : "No sections added yet. Click “Add Section” to start writing."}
          </p>
        )}
      </div>

      <div className={cn("border-t pt-5", isCard ? "border-secondary/70" : "border-secondary")}>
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
          hint={takeawayHint}
        />
      </div>
    </>
  );
}

export function BlogStatusSelectField({
  value,
  onChange,
  fallback,
}: {
  value: BlogArticleInput["status"];
  onChange: (next: BlogArticleInput["status"]) => void;
  fallback: BlogArticleInput["status"];
}) {
  return (
    <SelectField
      label="Status"
      value={value}
      options={BLOG_STATUS_OPTIONS}
      onChange={(v) => onChange(v ?? fallback)}
    />
  );
}
