"use client";

import { useState } from "react";
import { FieldGrid, TextAreaField, TextField, useEditor, type SaveAction } from "@/components/admin/form-kit";
import { CanvasDivider, SectionEditorShell, type EditorSectionMeta } from "@/components/admin/section-editor-shell";
import { ViewDivider, ViewField, ViewGrid } from "@/components/admin/section-view";
import type { BlogsPageEditorInput } from "@/types/admin";

type BlogsSectionId = "header" | "labels" | "categories";

export function BlogsPageEditor({
  initial,
  save,
}: {
  initial: BlogsPageEditorInput;
  save: SaveAction<BlogsPageEditorInput>;
}) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<BlogsSectionId>("header");

  const sections: readonly EditorSectionMeta[] = [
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
            <ViewField label="Primary button" value={value.closingPrimaryAction ? `${value.closingPrimaryAction.label} (${value.closingPrimaryAction.href})` : undefined} />
            <ViewField label="Secondary button" value={value.closingSecondaryAction ? `${value.closingSecondaryAction.label} (${value.closingSecondaryAction.href})` : undefined} />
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
      onSelect={(id) => setActiveId(id as BlogsSectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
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
            <TextField label="Eyebrow" value={value.eyebrow} onChange={(v) => update((d) => void (d.eyebrow = v))} required />
            <TextField label="Heading" value={value.heading} onChange={(v) => update((d) => void (d.heading = v))} required />
          </FieldGrid>
          <TextAreaField label="Lead" value={value.lead} onChange={(v) => update((d) => void (d.lead = v))} rows={2} required />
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
            <TextField label="Featured label" value={value.featuredLabel} onChange={(v) => update((d) => void (d.featuredLabel = v))} required />
            <TextField label="Library eyebrow" value={value.libraryEyebrow} onChange={(v) => update((d) => void (d.libraryEyebrow = v))} required />
            <TextField label="Latest heading" value={value.latestHeading} onChange={(v) => update((d) => void (d.latestHeading = v))} required />
            <TextField label="All categories label" value={value.allCategoriesLabel} onChange={(v) => update((d) => void (d.allCategoriesLabel = v))} required />
            <TextField label="Read more label" value={value.readMoreLabel} onChange={(v) => update((d) => void (d.readMoreLabel = v))} required />
            <TextField label="Load more button" value={value.loadMoreLabel} onChange={(v) => update((d) => void (d.loadMoreLabel = v))} required />
          </FieldGrid>
          <CanvasDivider title="Closing CTA strip" />
          <TextField label="Closing heading" value={value.closingHeading} onChange={(v) => update((d) => void (d.closingHeading = v))} required />
          <TextAreaField label="Closing description" value={value.closingDescription} onChange={(v) => update((d) => void (d.closingDescription = v))} rows={2} required />
          <FieldGrid>
            <TextField
              label="Primary button label"
              value={value.closingPrimaryAction?.label}
              onChange={(label) => update((d) => { d.closingPrimaryAction = { label, href: d.closingPrimaryAction?.href ?? "/contact" }; })}
              required
            />
            <TextField
              label="Primary button link"
              value={value.closingPrimaryAction?.href}
              onChange={(href) => update((d) => { d.closingPrimaryAction = { label: d.closingPrimaryAction?.label ?? "Enquire Now", href }; })}
              required
            />
            <TextField
              label="Secondary button label"
              value={value.closingSecondaryAction?.label}
              onChange={(label) => update((d) => { d.closingSecondaryAction = { label, href: d.closingSecondaryAction?.href ?? "/projects" }; })}
              required
            />
            <TextField
              label="Secondary button link"
              value={value.closingSecondaryAction?.href}
              onChange={(href) => update((d) => { d.closingSecondaryAction = { label: d.closingSecondaryAction?.label ?? "View Projects", href }; })}
              required
            />
          </FieldGrid>
          <CanvasDivider title="Empty state" />
          <TextField label="Empty heading" value={value.emptyHeading} onChange={(v) => update((d) => void (d.emptyHeading = v))} required />
          <TextAreaField label="Empty lead" value={value.emptyLead} onChange={(v) => update((d) => void (d.emptyLead = v))} rows={2} required />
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
