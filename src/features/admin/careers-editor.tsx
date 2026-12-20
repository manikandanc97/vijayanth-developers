"use client";

import { useState } from "react";
import {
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
  SectionEditorShell,
  TabbedRepeatableEditor,
  type EditorSectionMeta,
} from "@/components/admin/section-editor-shell";
import {
  ViewDivider,
  ViewField,
  ViewGrid,
  ViewItemSwitcher,
  ViewLinkPill,
  ViewStatusPill,
} from "@/components/admin/section-view";
import type { CareersInput } from "@/types/admin";

const STATUS_OPTIONS = [
  { value: "draft", label: "Draft (hidden)" },
  { value: "published", label: "Published" },
] as const;

type CareersSectionId = "intro" | "values" | "jobs" | "enquiry";

export function CareersEditor({ initial, save }: { initial: CareersInput; save: SaveAction<CareersInput> }) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<CareersSectionId>("intro");

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "intro",
      label: "Page Intro & SEO",
      description: "Banner copy, section intro, and search metadata.",
    },
    {
      id: "values",
      label: "Culture Cards",
      description: "What it is like to work at Vijayanth.",
      count: value.values.length,
    },
    {
      id: "jobs",
      label: "Job Openings",
      description: "Only published openings appear on the Careers page.",
      count: value.jobs.length,
    },
    {
      id: "enquiry",
      label: "Empty & Enquiry CTA",
      description: "Openings section labels, empty state copy, and general enquiry block.",
    },
  ];

  const viewContent = (
    <>
      {activeId === "intro" && (
        <>
          {value.banner && (
            <>
              <ViewField label="Banner heading" value={value.banner.heading} as="heading" />
              <ViewField label="Banner lead" value={value.banner.lead} as="body" />
              <ViewDivider title="Section introduction" />
            </>
          )}
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.eyebrow} />
            <ViewField label="Heading" value={value.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.lead} as="body" />
          {value.seo && (
            <>
              <ViewDivider title="SEO metadata" />
              <ViewField label="SEO title" value={value.seo.title} />
              <ViewField label="SEO description" value={value.seo.description} as="body" />
            </>
          )}
        </>
      )}

      {activeId === "values" && (
        <ViewItemSwitcher
          itemLabel="Card"
          items={value.values}
          itemTitle={(item) => item.title}
          renderItem={(item) => (
            <>
              <ViewField label="Title" value={item.title} as="heading" />
              <ViewField label="Description" value={item.description} as="body" />
            </>
          )}
        />
      )}

      {activeId === "jobs" && (
        <ViewItemSwitcher
          itemLabel="Opening"
          items={value.jobs}
          emptyText="No openings. The Careers page shows a general enquiry message instead."
          itemTitle={(job) => `${job.title || "Untitled role"}${job.status === "draft" ? " · Draft" : ""}`}
          renderItem={(job) => (
            <>
              <ViewGrid>
                <ViewField label="Role title" value={job.title} as="heading" />
                <ViewStatusPill
                  label="Status"
                  checked={job.status === "published"}
                  onLabel="Published"
                  offLabel="Draft (hidden)"
                />
                <ViewField label="Department" value={job.department} />
                <ViewField label="Location" value={job.location} />
                <ViewField label="Employment type" value={job.employmentType} />
                <ViewField label="Experience" value={job.experienceRequirements} />
              </ViewGrid>
              <ViewField label="Description" value={job.description} as="body" />
              <ViewField label="How to apply" value={job.applicationInstructions} as="body" />
            </>
          )}
        />
      )}

      {activeId === "enquiry" && (
        <>
          <ViewGrid>
            <ViewField label="Openings eyebrow" value={value.jobsEyebrow} />
            <ViewField label="Openings heading" value={value.jobsHeading} as="heading" />
          </ViewGrid>
          <ViewDivider title="No-openings message" />
          <ViewField label="Empty heading" value={value.emptyHeading} as="heading" />
          <ViewField label="Empty lead" value={value.emptyLead} as="body" />
          <ViewDivider title="General enquiry callout" />
          <ViewField label="Enquiry heading" value={value.enquiryHeading} as="heading" />
          <ViewField label="Enquiry lead" value={value.enquiryLead} as="body" />
          {value.enquiryAction && <ViewLinkPill label="Action button" action={value.enquiryAction} />}
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as CareersSectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      view={viewContent}
    >
      {activeId === "intro" && (
        <>
          {value.banner && (
            <>
              <TextField
                label="Banner heading"
                value={value.banner.heading}
                onChange={(v) => update((d) => void (d.banner = { ...d.banner!, heading: v }))}
                required
              />
              <TextAreaField
                label="Banner lead"
                value={value.banner.lead}
                onChange={(v) => update((d) => void (d.banner = { ...d.banner!, lead: v }))}
                rows={2}
                required
              />
              <CanvasDivider title="Section introduction" />
            </>
          )}
          <FieldGrid>
            <TextField label="Eyebrow" value={value.eyebrow} onChange={(v) => update((d) => void (d.eyebrow = v))} required />
            <TextField label="Heading" value={value.heading} onChange={(v) => update((d) => void (d.heading = v))} required />
          </FieldGrid>
          <TextAreaField label="Lead" value={value.lead} onChange={(v) => update((d) => void (d.lead = v))} rows={3} required />
          {value.seo && (
            <>
              <CanvasDivider title="SEO metadata" />
              <TextField
                label="SEO title"
                value={value.seo.title}
                onChange={(v) => update((d) => void (d.seo = { ...d.seo!, title: v }))}
                required
              />
              <TextAreaField
                label="SEO description"
                value={value.seo.description}
                onChange={(v) => update((d) => void (d.seo = { ...d.seo!, description: v }))}
                rows={3}
                required
              />
            </>
          )}
        </>
      )}

      {activeId === "values" && (
        <TabbedRepeatableEditor
          itemLabel="Card"
          addLabel="Add Card"
          items={value.values}
          maxItems={12}
          onChange={(items) => update((d) => void (d.values = items))}
          itemTitle={(item) => item.title}
          createItem={() => ({ id: newItemId("culture"), title: "", description: "" })}
          renderItem={(item, set) => (
            <>
              <TextField label="Title" value={item.title} onChange={(title) => set({ ...item, title })} required />
              <TextAreaField label="Description" value={item.description} onChange={(description) => set({ ...item, description })} rows={3} required />
            </>
          )}
        />
      )}

      {activeId === "jobs" && (
        <TabbedRepeatableEditor
          itemLabel="Opening"
          addLabel="Add Opening"
          items={value.jobs}
          maxItems={50}
          emptyText="No openings. The Careers page shows a general enquiry message instead."
          onChange={(items) => update((d) => void (d.jobs = items))}
          itemTitle={(job) => `${job.title || "Untitled role"}${job.status === "draft" ? " · Draft" : ""}`}
          createItem={() => ({
            id: newItemId("job"),
            title: "",
            department: "",
            location: "",
            employmentType: "Full-time",
            experienceRequirements: "",
            description: "",
            applicationInstructions: "",
            status: "draft" as const,
            displayOrder: 0,
          })}
          renderItem={(job, set) => (
            <>
              <FieldGrid>
                <TextField label="Role title" value={job.title} onChange={(title) => set({ ...job, title })} required />
                <SelectField label="Status" value={job.status} options={STATUS_OPTIONS} onChange={(jobStatus) => set({ ...job, status: jobStatus ?? "draft" })} />
                <TextField label="Department" value={job.department} onChange={(department) => set({ ...job, department })} required />
                <TextField label="Location" value={job.location} onChange={(location) => set({ ...job, location })} required />
                <TextField label="Employment type" value={job.employmentType} onChange={(employmentType) => set({ ...job, employmentType })} required />
                <TextField label="Experience" value={job.experienceRequirements} onChange={(experienceRequirements) => set({ ...job, experienceRequirements })} required />
              </FieldGrid>
              <TextAreaField label="Description" value={job.description} onChange={(description) => set({ ...job, description })} rows={4} required />
              <TextAreaField label="How to apply" value={job.applicationInstructions} onChange={(applicationInstructions) => set({ ...job, applicationInstructions })} rows={2} required />
            </>
          )}
        />
      )}

      {activeId === "enquiry" && (
        <>
          <FieldGrid>
            <TextField label="Openings eyebrow" value={value.jobsEyebrow} onChange={(v) => update((d) => void (d.jobsEyebrow = v))} />
            <TextField label="Openings heading" value={value.jobsHeading} onChange={(v) => update((d) => void (d.jobsHeading = v))} />
          </FieldGrid>
          <CanvasDivider title="No-openings message" />
          <TextField label="Empty heading" value={value.emptyHeading} onChange={(v) => update((d) => void (d.emptyHeading = v))} />
          <TextAreaField label="Empty lead" value={value.emptyLead} onChange={(v) => update((d) => void (d.emptyLead = v))} rows={2} />
          <CanvasDivider title="General enquiry callout" />
          <TextField label="Enquiry heading" value={value.enquiryHeading} onChange={(v) => update((d) => void (d.enquiryHeading = v))} />
          <TextAreaField label="Enquiry lead" value={value.enquiryLead} onChange={(v) => update((d) => void (d.enquiryLead = v))} rows={2} />
          {value.enquiryAction && (
            <FieldGrid>
              <TextField
                label="Button text"
                value={value.enquiryAction.label}
                onChange={(label) => update((d) => void (d.enquiryAction = { ...d.enquiryAction!, label }))}
              />
              <TextField
                label="Button link"
                value={value.enquiryAction.href}
                onChange={(href) => update((d) => void (d.enquiryAction = { ...d.enquiryAction!, href }))}
                hint="/path or https://"
              />
            </FieldGrid>
          )}
        </>
      )}
    </SectionEditorShell>
  );
}
