"use client";

import { useState } from "react";
import {
  emptyImage,
  FieldGrid,
  newItemId,
  SelectField,
  TextAreaField,
  TextField,
  useEditor,
  type SaveAction,
} from "@/components/admin/form-kit";
import {
  CanvasDivider,
  FlatImageField,
  FlatToggleField,
  SectionEditorShell,
  TabbedRepeatableEditor,
  type EditorSectionMeta,
} from "@/components/admin/section-editor-shell";
import {
  ViewDivider,
  ViewField,
  ViewGrid,
  ViewImage,
  ViewItemSwitcher,
  ViewStatusPill,
} from "@/components/admin/section-view";
import type { GalleryPageEditorInput } from "@/types/admin";
import type { GalleryCategory } from "@/types/content";

type GallerySectionId = "items" | "page-header";

export function GalleryEditor({
  initial,
  categories,
  save,
}: {
  initial: GalleryPageEditorInput;
  categories: { value: GalleryCategory; label: string }[];
  save: SaveAction<GalleryPageEditorInput>;
}) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<GallerySectionId>("items");

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "items",
      label: "Gallery Images",
      description: "Order here is the order on the public gallery page. Use arrows to reorder.",
      count: value.items.length,
    },
    {
      id: "page-header",
      label: "Page Header & SEO",
      description: "Banner copy, section intro, visual disclosure, filter label, and SEO metadata.",
    },
  ];

  const categoryLabel = (cat: GalleryCategory) =>
    categories.find((c) => c.value === cat)?.label ?? cat;

  const viewContent = (
    <>
      {activeId === "items" && (
        <ViewItemSwitcher
          itemLabel="Image"
          items={value.items}
          emptyText="No images yet."
          itemTitle={(item) => item.caption}
          renderItem={(item) => (
            <>
              <ViewGrid>
                <ViewField label="Caption" value={item.caption} as="heading" />
                <ViewField label="Category" value={categoryLabel(item.category)} />
              </ViewGrid>
              <ViewStatusPill
                label="Illustrative visual"
                checked={item.isIllustrative}
                onLabel="Illustrative"
                offLabel="Real photo"
              />
              <ViewImage value={item.image} />
            </>
          )}
        />
      )}

      {activeId === "page-header" && (
        <>
          <ViewField label="Banner heading" value={value.banner.heading} as="heading" />
          <ViewField label="Banner lead" value={value.banner.lead} as="body" />
          <ViewDivider title="Section introduction" />
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.eyebrow} />
            <ViewField label="All categories label" value={value.allCategoriesLabel} />
          </ViewGrid>
          <ViewField label="Heading" value={value.heading} as="heading" />
          <ViewField label="Lead" value={value.lead} as="body" />
          <ViewField label="Visual disclosure" value={value.visualDisclosure} />
          <ViewDivider title="SEO metadata" />
          <ViewField label="SEO title" value={value.seo.title} />
          <ViewField label="SEO description" value={value.seo.description} as="body" />
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as GallerySectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      view={viewContent}
    >
      {activeId === "items" && (
        <TabbedRepeatableEditor
          itemLabel="Image"
          addLabel="Add Image"
          items={value.items}
          maxItems={200}
          emptyText="No images yet. Add the first one."
          onChange={(items) => update((d) => void (d.items = items))}
          itemTitle={(item) => item.caption}
          createItem={() => ({
            id: newItemId("gallery"),
            caption: "",
            category: categories[0]?.value ?? "land-developments",
            isIllustrative: false,
            image: emptyImage(),
          })}
          renderItem={(item, set) => (
            <>
              <FieldGrid>
                <TextField label="Caption" value={item.caption} onChange={(caption) => set({ ...item, caption })} required />
                <SelectField
                  label="Category"
                  value={item.category}
                  options={categories}
                  onChange={(category) => set({ ...item, category: category ?? item.category })}
                />
              </FieldGrid>
              <FlatToggleField
                label="Illustrative visual"
                description="Marks stand-in artwork so the site labels it as illustrative."
                checked={item.isIllustrative}
                onChange={(isIllustrative) => set({ ...item, isIllustrative })}
              />
              <FlatImageField value={item.image} onChange={(image) => set({ ...item, image })} />
            </>
          )}
        />
      )}

      {activeId === "page-header" && (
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
          <CanvasDivider title="Section introduction" />
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.eyebrow}
              onChange={(v) => update((d) => void (d.eyebrow = v))}
              required
            />
            <TextField
              label="All categories label"
              value={value.allCategoriesLabel}
              onChange={(v) => update((d) => void (d.allCategoriesLabel = v))}
              required
            />
          </FieldGrid>
          <TextField
            label="Heading"
            value={value.heading}
            onChange={(v) => update((d) => void (d.heading = v))}
            required
          />
          <TextAreaField
            label="Lead"
            value={value.lead}
            onChange={(v) => update((d) => void (d.lead = v))}
            rows={3}
            required
          />
          <TextField
            label="Visual disclosure"
            value={value.visualDisclosure}
            onChange={(v) => update((d) => void (d.visualDisclosure = v))}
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
            rows={3}
            required
          />
        </>
      )}
    </SectionEditorShell>
  );
}
