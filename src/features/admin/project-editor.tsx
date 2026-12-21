"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { ExternalLink } from "lucide-react";
import { buttonVariants } from "@/components/ui/button";
import { AdminImageField } from "@/components/admin/lazy-admin-image-field";
import {
  FieldGrid,
  SelectField,
  StringListField,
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
  ViewStringList,
} from "@/components/admin/section-view";
import type { ProjectInput } from "@/types/admin";

const STATUS_OPTIONS = [
  { value: "ongoing", label: "Ongoing" },
  { value: "completed", label: "Completed" },
  { value: "upcoming", label: "Upcoming" },
] as const;
const CATEGORY_OPTIONS = [
  { value: "residential", label: "Residential" },
  { value: "commercial", label: "Commercial" },
  { value: "mixed-use", label: "Mixed use" },
  { value: "infrastructure", label: "Infrastructure" },
] as const;
const GALLERY_CATEGORY_OPTIONS = [
  { value: "plots", label: "Plots" },
  { value: "customers", label: "Customers" },
  { value: "site", label: "Site" },
] as const;

type ProjectSectionId =
  | "basics"
  | "snapshot"
  | "overview"
  | "highlights"
  | "gallery"
  | "location"
  | "faqs"
  | "seo";

export function ProjectEditor({
  initial,
  save,
}: {
  initial: ProjectInput;
  save: SaveAction<ProjectInput, string>;
}) {
  const router = useRouter();
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<ProjectSectionId>("basics");
  const isNew = !initial.id;

  const labelFor = (options: readonly { value: string; label: string }[], v: string | undefined) =>
    options.find((opt) => opt.value === v)?.label ?? v;

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "basics",
      label: "Basics",
      description: "Title, URL slug, listing status, summary, and cover image.",
    },
    {
      id: "snapshot",
      label: "Snapshot",
      description: "Quick facts bar. Non-financial details only (no price, rate, or EMI).",
      count: value.snapshot?.length ?? 0,
    },
    {
      id: "overview",
      label: "Overview",
      description: "Overview heading, paragraphs, and bullet highlights.",
    },
    {
      id: "highlights",
      label: "Highlights",
      description: "Infrastructure and key project highlights.",
      count: value.highlights?.length ?? 0,
    },
    {
      id: "gallery",
      label: "Project Gallery",
      description: "Photos associated with this project.",
      count: value.gallery?.length ?? 0,
    },
    {
      id: "location",
      label: "Location & Landmarks",
      description: "Google Maps embed URL and nearby landmarks.",
      count: value.locationDetails?.landmarks?.length ?? 0,
    },
    {
      id: "faqs",
      label: "FAQs",
      description: "Frequently asked questions for this project.",
      count: value.faqs?.length ?? 0,
    },
    {
      id: "seo",
      label: "SEO Metadata",
      description: "Optional. Defaults to “{name} | Vijayanth Developers” and the summary.",
    },
  ];

  const headerExtra = !isNew ? (
    <div className="flex items-center justify-end">
      <a
        href={`/projects/${value.slug}`}
        target="_blank"
        rel="noopener noreferrer"
        className={buttonVariants({
          variant: "outline",
          size: "sm",
          className: "inline-flex items-center justify-center gap-2",
        })}
      >
        View live project <ExternalLink aria-hidden className="h-4 w-4 shrink-0" />
      </a>
    </div>
  ) : null;

  const viewContent = (
    <>
      {activeId === "basics" && (
        <>
          <ViewGrid>
            <ViewField label="Project name" value={value.title} as="heading" />
            <ViewField label="URL slug" value={value.slug ? `/projects/${value.slug}` : ""} as="mono" />
            <ViewField label="Status" value={labelFor(STATUS_OPTIONS, value.status)} empty="Not yet confirmed" />
            <ViewField label="Category" value={labelFor(CATEGORY_OPTIONS, value.category)} empty="Not set" />
            <ViewField label="Location" value={value.location} />
            <ViewField label="Project type" value={value.projectType} />
            <ViewField label="Display order" value={value.displayOrder} />
            <ViewStatusPill
              label="Featured"
              checked={value.featured}
              onLabel="Featured on homepage"
              offLabel="Standard listing"
            />
          </ViewGrid>
          <ViewField label="Summary" value={value.summary} as="body" />
          <ViewImage label="Cover image" value={value.image} />
        </>
      )}

      {activeId === "snapshot" && (
        <>
          <ViewGrid>
            <ViewField label="Total area" value={value.areaSqFt} />
            <ViewField label="Completion year" value={value.completionYear} />
          </ViewGrid>
          <ViewDivider title="Extra facts" />
          <ViewItemSwitcher
            itemLabel="Fact"
            items={value.snapshot ?? []}
            itemTitle={(item) => item.label}
            renderItem={(item) => (
              <ViewGrid>
                <ViewField label="Label" value={item.label} />
                <ViewField label="Value" value={item.value} as="heading" />
              </ViewGrid>
            )}
          />
        </>
      )}

      {activeId === "overview" && (
        <>
          <ViewField label="Overview heading" value={value.overview?.heading} as="heading" />
          <ViewStringList label="Paragraphs" items={value.overview?.paragraphs} />
          <ViewStringList label="Bullets" items={value.overview?.bullets} />
        </>
      )}

      {activeId === "highlights" && (
        <ViewItemSwitcher
          itemLabel="Highlight"
          items={value.highlights ?? []}
          itemTitle={(item) => item.title}
          renderItem={(item) => (
            <>
              <ViewField label="Title" value={item.title} as="heading" />
              <ViewField label="Description" value={item.description} as="body" />
            </>
          )}
        />
      )}

      {activeId === "gallery" && (
        <ViewItemSwitcher
          itemLabel="Photo"
          items={value.gallery ?? []}
          itemTitle={(item) => item.alt || item.src}
          renderItem={(item) => (
            <>
              <ViewGrid>
                <ViewField label="Alt text" value={item.alt} as="heading" />
                <ViewField
                  label="Category"
                  value={labelFor(GALLERY_CATEGORY_OPTIONS, item.category)}
                  empty="None"
                />
              </ViewGrid>
              <ViewImage
                label="Photo"
                value={{ src: item.src, alt: item.alt, width: 1200, height: 900 }}
              />
            </>
          )}
        />
      )}

      {activeId === "location" && (
        <>
          <ViewField label="Google Maps embed URL" value={value.locationDetails?.mapEmbedUrl} as="mono" />
          <ViewDivider title="Landmarks" />
          <ViewItemSwitcher
            itemLabel="Landmark"
            items={value.locationDetails?.landmarks ?? []}
            itemTitle={(item) => item.name}
            renderItem={(item) => (
              <ViewGrid>
                <ViewField label="Name" value={item.name} as="heading" />
                <ViewField label="Distance" value={item.distance} />
              </ViewGrid>
            )}
          />
        </>
      )}

      {activeId === "faqs" && (
        <ViewItemSwitcher
          itemLabel="FAQ"
          items={value.faqs ?? []}
          itemTitle={(item) => item.question}
          renderItem={(item) => (
            <>
              <ViewField label="Question" value={item.question} as="heading" />
              <ViewField label="Answer" value={item.answer} as="body" />
            </>
          )}
        />
      )}

      {activeId === "seo" && (
        <>
          <ViewField label="SEO title" value={value.seo?.title} as="heading" />
          <ViewField label="SEO description" value={value.seo?.description} as="body" />
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as ProjectSectionId)}
      dirty={dirty || isNew}
      pending={pending}
      status={status}
      defaultEditing={isNew}
      saveLabel={isNew ? "Create project" : "Save Changes"}
      onSave={(onDone, sectionLabel) =>
        submit(
          (result) => {
            onDone?.();
            if (isNew && result.data) router.replace(`/admin/projects/${result.data}`);
          },
          { sectionLabel: isNew ? undefined : sectionLabel }
        )
      }
      onCancel={reset}
      onClearStatus={clearStatus}
      headerExtra={headerExtra}
      view={viewContent}
    >
      {activeId === "basics" && (
        <>
          <FieldGrid>
            <TextField label="Project name" value={value.title} onChange={(v) => update((d) => void (d.title = v))} required />
            <TextField
              label="URL slug"
              value={value.slug}
              onChange={(v) => update((d) => void (d.slug = v))}
              hint={value.slug ? `/projects/${value.slug}` : "Leave empty to generate from the name."}
            />
            <SelectField label="Status" value={value.status} options={STATUS_OPTIONS} emptyLabel="Not yet confirmed" onChange={(v) => update((d) => void (d.status = v))} />
            <SelectField label="Category" value={value.category} options={CATEGORY_OPTIONS} emptyLabel="Not set" onChange={(v) => update((d) => void (d.category = v))} />
            <TextField label="Location" value={value.location} onChange={(v) => update((d) => void (d.location = v))} />
            <TextField label="Project type" value={value.projectType} onChange={(v) => update((d) => void (d.projectType = v))} hint="e.g. Residential Plotted Development" />
            <TextField label="Display order" type="number" value={value.displayOrder} onChange={(v) => update((d) => void (d.displayOrder = Number(v)))} hint="Lower numbers appear first." />
          </FieldGrid>
          <FlatToggleField label="Featured" description="Show this project in the homepage developments deck." checked={value.featured} onChange={(v) => update((d) => void (d.featured = v))} />
          <TextAreaField label="Summary" value={value.summary} onChange={(v) => update((d) => void (d.summary = v))} rows={3} hint="Short card description. No pricing." />
          <FlatImageField label="Cover image" value={value.image} onChange={(v) => update((d) => void (d.image = v))} />
        </>
      )}

      {activeId === "snapshot" && (
        <>
          <FieldGrid>
            <TextField label="Total area" value={value.areaSqFt} onChange={(v) => update((d) => void (d.areaSqFt = v))} hint="e.g. 4.5 Acres" />
            <TextField label="Completion year" value={value.completionYear} onChange={(v) => update((d) => void (d.completionYear = v))} />
          </FieldGrid>
          <CanvasDivider title="Extra facts" />
          <TabbedRepeatableEditor
            itemLabel="Fact"
            addLabel="Add Fact"
            items={value.snapshot ?? []}
            maxItems={12}
            onChange={(items) => update((d) => void (d.snapshot = items))}
            itemTitle={(item) => item.label}
            createItem={() => ({ label: "", value: "" })}
            renderItem={(item, set) => (
              <FieldGrid>
                <TextField label="Label" value={item.label} onChange={(label) => set({ ...item, label })} required />
                <TextField label="Value" value={item.value} onChange={(v) => set({ ...item, value: v })} required />
              </FieldGrid>
            )}
          />
        </>
      )}

      {activeId === "overview" && (
        <>
          <TextField label="Overview heading" value={value.overview?.heading} onChange={(v) => update((d) => void (d.overview = { paragraphs: [], ...d.overview, heading: v }))} />
          <StringListField
            label="Paragraph"
            multiline
            maxItems={10}
            addLabel="Add paragraph"
            items={value.overview?.paragraphs}
            onChange={(paragraphs) => update((d) => void (d.overview = { ...d.overview, paragraphs }))}
          />
          <StringListField
            label="Bullet"
            maxItems={20}
            addLabel="Add bullet"
            items={value.overview?.bullets}
            onChange={(bullets) => update((d) => void (d.overview = { paragraphs: [], ...d.overview, bullets }))}
          />
        </>
      )}

      {activeId === "highlights" && (
        <TabbedRepeatableEditor
          itemLabel="Highlight"
          addLabel="Add Highlight"
          items={value.highlights ?? []}
          maxItems={16}
          onChange={(items) => update((d) => void (d.highlights = items))}
          itemTitle={(item) => item.title}
          createItem={() => ({ title: "", description: "" })}
          renderItem={(item, set) => (
            <>
              <TextField label="Title" value={item.title} onChange={(title) => set({ ...item, title })} required />
              <TextAreaField label="Description" value={item.description} onChange={(description) => set({ ...item, description })} rows={2} />
            </>
          )}
        />
      )}

      {activeId === "gallery" && (
        <TabbedRepeatableEditor
          itemLabel="Photo"
          addLabel="Add Photo"
          items={value.gallery ?? []}
          maxItems={60}
          onChange={(items) => update((d) => void (d.gallery = items))}
          itemTitle={(item) => item.alt || item.src}
          createItem={() => ({ src: "", alt: "" })}
          renderItem={(item, set) => (
            <div className="grid gap-4">
              <AdminImageField
                label="Gallery photo"
                folder="projects"
                showDimensions={false}
                compact
                value={{ src: item.src, alt: item.alt, width: 1200, height: 900 }}
                onChange={(img) => set({ ...item, src: img.src, alt: img.alt })}
              />
              <SelectField label="Category" value={item.category} options={GALLERY_CATEGORY_OPTIONS} emptyLabel="None" onChange={(category) => set({ ...item, category })} />
            </div>
          )}
        />
      )}

      {activeId === "location" && (
        <>
          <TextField
            label="Google Maps embed URL"
            type="url"
            value={value.locationDetails?.mapEmbedUrl}
            onChange={(v) => update((d) => void (d.locationDetails = { ...d.locationDetails, mapEmbedUrl: v }))}
            hint="From Google Maps → Share → Embed a map (the src link only)."
          />
          <CanvasDivider title="Landmarks" />
          <TabbedRepeatableEditor
            itemLabel="Landmark"
            addLabel="Add Landmark"
            items={value.locationDetails?.landmarks ?? []}
            maxItems={20}
            onChange={(landmarks) => update((d) => void (d.locationDetails = { ...d.locationDetails, landmarks }))}
            itemTitle={(item) => item.name}
            createItem={() => ({ name: "", distance: "" })}
            renderItem={(item, set) => (
              <FieldGrid>
                <TextField label="Name" value={item.name} onChange={(name) => set({ ...item, name })} required />
                <TextField label="Distance" value={item.distance} onChange={(distance) => set({ ...item, distance })} hint="e.g. 2 km" />
              </FieldGrid>
            )}
          />
        </>
      )}

      {activeId === "faqs" && (
        <TabbedRepeatableEditor
          itemLabel="FAQ"
          addLabel="Add Question"
          items={value.faqs ?? []}
          maxItems={20}
          onChange={(faqs) => update((d) => void (d.faqs = faqs))}
          itemTitle={(item) => item.question}
          createItem={() => ({ question: "", answer: "" })}
          renderItem={(item, set) => (
            <>
              <TextField label="Question" value={item.question} onChange={(question) => set({ ...item, question })} required />
              <TextAreaField label="Answer" value={item.answer} onChange={(answer) => set({ ...item, answer })} rows={3} required />
            </>
          )}
        />
      )}

      {activeId === "seo" && (
        <FieldGrid>
          <TextField label="SEO title" value={value.seo?.title} onChange={(v) => update((d) => void (d.seo = { description: "", ...d.seo, title: v }))} />
          <TextField label="SEO description" value={value.seo?.description} onChange={(v) => update((d) => void (d.seo = { title: "", ...d.seo, description: v }))} />
        </FieldGrid>
      )}
    </SectionEditorShell>
  );
}
