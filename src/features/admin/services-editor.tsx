"use client";

import { useState } from "react";
import { Badge } from "@/components/ui/badge";
import { ConfirmDialog } from "@/components/admin/confirm-dialog";
import { cn } from "@/lib/utils";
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
  FlatImageField,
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
  ViewLinkPill,
} from "@/components/admin/section-view";
import type { ServiceEditorItem } from "@/types/admin";
import type { FeatureItem, ServiceFeatureIcon } from "@/types/content";

const FEATURE_ICONS: ServiceFeatureIcon[] = [
  "location", "connectivity", "information", "potential", "site", "layout", "roads", "clarity", "access", "home",
  "architecture", "living", "city", "planning", "design", "communication", "care", "interest", "verified", "guidance", "notice",
];
const ICON_OPTIONS = FEATURE_ICONS.map((icon) => ({
  value: icon,
  label: icon.charAt(0).toUpperCase() + icon.slice(1),
}));

type ServiceSectionId = "card" | "page" | "features" | "faqs";

function FeatureList({
  label,
  items,
  onChange,
}: {
  label: string;
  items: FeatureItem[];
  onChange: (items: FeatureItem[]) => void;
}) {
  return (
    <TabbedRepeatableEditor
      itemLabel={label}
      addLabel={`Add ${label}`}
      items={items}
      onChange={onChange}
      maxItems={12}
      itemTitle={(item) => item.title}
      createItem={() => ({ id: newItemId("feature"), title: "", description: "" })}
      renderItem={(item, set) => (
        <>
          <FieldGrid>
            <TextField label="Title" value={item.title} onChange={(title) => set({ ...item, title })} required />
            <SelectField
              label="Icon"
              value={item.icon}
              options={ICON_OPTIONS}
              emptyLabel="No icon"
              onChange={(icon) => set({ ...item, icon })}
            />
          </FieldGrid>
          <TextAreaField
            label="Description"
            value={item.description}
            onChange={(description) => set({ ...item, description })}
            rows={2}
            required
          />
        </>
      )}
    />
  );
}

export function ServicesEditor({
  initial,
  save,
}: {
  initial: ServiceEditorItem[];
  save: SaveAction<ServiceEditorItem[]>;
}) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeIndex, setActiveIndex] = useState(0);
  const [activeId, setActiveId] = useState<ServiceSectionId>("card");
  const [pendingServiceIndex, setPendingServiceIndex] = useState<number | null>(null);
  const service = value[activeIndex];
  const setCard = (patch: Partial<ServiceEditorItem["card"]>) =>
    update((d) => void Object.assign(d[activeIndex].card, patch));
  const setDetail = (patch: Partial<NonNullable<ServiceEditorItem["detail"]>>) =>
    update((d) => {
      const detail = d[activeIndex].detail;
      if (detail) Object.assign(detail, patch);
    });

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "card",
      label: "Service Card",
      description: "Shown on the homepage, navigation menu, and contact form.",
    },
    ...(service?.detail
      ? ([
          {
            id: "page",
            label: "Service Page",
            description: `/services/${service.detail.slug}`,
          },
          {
            id: "features",
            label: "Features & Approach",
            description: "Key highlights, methodology, and optional project callout labels.",
            count: service.detail.features.length + service.detail.approach.length,
          },
          {
            id: "faqs",
            label: "FAQs",
            description: "Frequently asked questions displayed on the service page.",
            count: service.detail.faqs.length,
          },
        ] as const)
      : []),
  ];

  const handleSelectService = (index: number) => {
    if (index === activeIndex) return;
    if (dirty) {
      setPendingServiceIndex(index);
      return;
    }
    clearStatus();
    setActiveIndex(index);
    setActiveId("card");
  };

  const handleConfirmSwitchService = () => {
    const nextIndex = pendingServiceIndex;
    setPendingServiceIndex(null);
    reset();
    if (nextIndex !== null) {
      setActiveIndex(nextIndex);
      setActiveId("card");
    }
  };

  const serviceTabs = (
    <div role="tablist" aria-label="Services" className="flex flex-wrap gap-2">
      {value.map((item, index) => (
        <button
          key={item.card.id}
          type="button"
          role="tab"
          aria-selected={index === activeIndex}
          onClick={() => handleSelectService(index)}
          className={cn(
            "inline-flex cursor-pointer items-center gap-2 rounded-full border px-4 py-2 text-sm font-medium transition-colors focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
            index === activeIndex
              ? "border-primary bg-primary text-primary-foreground"
              : "border-border bg-surface-raised text-foreground hover:border-primary hover:bg-secondary/60"
          )}
        >
          {item.card.title}
          {item.card.status && (
            <Badge variant="electric" className="px-2 py-0 text-[10px]">
              {item.card.status}
            </Badge>
          )}
        </button>
      ))}
    </div>
  );

  const viewContent = service ? (
    <>
      {activeId === "card" && (
        <>
          <ViewGrid>
            <ViewField label="Title" value={service.card.title} as="heading" />
            <ViewField label="Status badge" value={service.card.status} empty="Active (no badge)" />
          </ViewGrid>
          <ViewField label="Short description" value={service.card.description} as="body" />
          <ViewImage value={service.card.image} />
        </>
      )}

      {activeId === "page" && service.detail && (
        <>
          {service.detail.banner && (
            <>
              <ViewGrid>
                <ViewField label="Banner heading" value={service.detail.banner.heading} as="heading" />
                <ViewField label="Banner lead" value={service.detail.banner.lead} as="body" />
              </ViewGrid>
              <ViewDivider title="Page introduction" />
            </>
          )}
          <ViewGrid>
            <ViewField label="Eyebrow" value={service.detail.eyebrow} />
            <ViewField label="Page status badge" value={service.detail.status} empty="None" />
            <ViewField label="Heading" value={service.detail.heading} as="heading" />
            <ViewField label="Heading accent" value={service.detail.headingAccent} as="accent" />
          </ViewGrid>
          <ViewField label="Introduction" value={service.detail.introduction} as="body" />
          {service.detail.primaryAction && (
            <ViewLinkPill label="Primary button" action={service.detail.primaryAction} />
          )}
          <ViewDivider title="SEO metadata" />
          <ViewField label="SEO title" value={service.detail.seo.title} />
          <ViewField label="SEO description" value={service.detail.seo.description} as="body" />
        </>
      )}

      {activeId === "features" && service.detail && (
        <>
          <ViewGrid>
            <ViewField label="Features eyebrow" value={service.detail.featuresEyebrow} />
            <ViewField label="Features heading" value={service.detail.featuresHeading} as="heading" />
          </ViewGrid>
          <ViewField label="Features lead" value={service.detail.featuresLead} as="body" />
          <ViewItemSwitcher
            itemLabel="Feature"
            items={service.detail.features}
            itemTitle={(item) => item.title}
            renderItem={(item) => (
              <>
                <ViewGrid>
                  <ViewField label="Title" value={item.title} as="heading" />
                  <ViewField label="Icon" value={item.icon} empty="No icon" />
                </ViewGrid>
                <ViewField label="Description" value={item.description} as="body" />
              </>
            )}
          />

          <ViewDivider title="Approach" />
          <ViewGrid>
            <ViewField label="Approach eyebrow" value={service.detail.approachEyebrow} />
            <ViewField label="Approach heading" value={service.detail.approachHeading} as="heading" />
          </ViewGrid>
          <ViewField label="Approach lead" value={service.detail.approachLead} as="body" />
          <ViewItemSwitcher
            itemLabel="Step"
            items={service.detail.approach}
            itemTitle={(item) => item.title}
            renderItem={(item) => (
              <>
                <ViewGrid>
                  <ViewField label="Title" value={item.title} as="heading" />
                  <ViewField label="Icon" value={item.icon} empty="No icon" />
                </ViewGrid>
                <ViewField label="Description" value={item.description} as="body" />
              </>
            )}
          />

          {(service.detail.projectsHeading || service.detail.interestHeading) && (
            <>
              <ViewDivider title="Additional section labels" />
              <ViewGrid>
                <ViewField label="Projects eyebrow" value={service.detail.projectsEyebrow} />
                <ViewField label="Projects heading" value={service.detail.projectsHeading} />
                <ViewField label="Interest heading" value={service.detail.interestHeading} />
                <ViewField label="Interest lead" value={service.detail.interestLead} />
              </ViewGrid>
            </>
          )}
        </>
      )}

      {activeId === "faqs" && service.detail && (
        <ViewItemSwitcher
          itemLabel="FAQ"
          items={service.detail.faqs}
          itemTitle={(faq) => faq.question}
          renderItem={(faq) => (
            <>
              <ViewField label="Question" value={faq.question} as="heading" />
              <ViewField label="Answer" value={faq.answer} as="body" />
            </>
          )}
        />
      )}
    </>
  ) : null;

  return (
    <>
    <SectionEditorShell
      key={activeIndex}
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as ServiceSectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
      saveLabel="Save Changes"
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      headerExtra={serviceTabs}
      view={viewContent}
    >
      {service && activeId === "card" && (
        <>
          <FieldGrid>
            <TextField label="Title" value={service.card.title} onChange={(title) => setCard({ title })} required />
            <TextField
              label="Status badge"
              value={service.card.status}
              onChange={(cardStatus) => setCard({ status: cardStatus })}
              hint="e.g. Upcoming. Leave empty when the service is active."
            />
          </FieldGrid>
          <TextAreaField
            label="Short description"
            value={service.card.description}
            onChange={(description) => setCard({ description })}
            rows={3}
            required
          />
          <FlatImageField value={service.card.image} onChange={(image) => setCard({ image })} />
        </>
      )}

      {service?.detail && activeId === "page" && (
        <>
          {service.detail.banner && (
            <>
              <FieldGrid>
                <TextField
                  label="Banner heading"
                  value={service.detail.banner.heading}
                  onChange={(heading) => setDetail({ banner: { ...service.detail!.banner!, heading } })}
                  required
                />
                <TextField
                  label="Banner lead"
                  value={service.detail.banner.lead}
                  onChange={(lead) => setDetail({ banner: { ...service.detail!.banner!, lead } })}
                  required
                />
              </FieldGrid>
              <CanvasDivider title="Page introduction" />
            </>
          )}
          <FieldGrid>
            <TextField label="Eyebrow" value={service.detail.eyebrow} onChange={(eyebrow) => setDetail({ eyebrow })} required />
            <TextField label="Page status badge" value={service.detail.status} onChange={(detailStatus) => setDetail({ status: detailStatus })} />
            <TextField label="Heading" value={service.detail.heading} onChange={(heading) => setDetail({ heading })} required />
            <TextField label="Heading accent (italic)" value={service.detail.headingAccent} onChange={(headingAccent) => setDetail({ headingAccent })} />
          </FieldGrid>
          <TextAreaField
            label="Introduction"
            value={service.detail.introduction}
            onChange={(introduction) => setDetail({ introduction })}
            rows={5}
            required
          />
          {service.detail.primaryAction && (
            <FieldGrid>
              <TextField
                label="Primary button text"
                value={service.detail.primaryAction.label}
                onChange={(label) => setDetail({ primaryAction: { ...service.detail!.primaryAction!, label } })}
                required
              />
              <TextField
                label="Primary button link"
                value={service.detail.primaryAction.href}
                onChange={(href) => setDetail({ primaryAction: { ...service.detail!.primaryAction!, href } })}
                required
                hint="/path or https://"
              />
            </FieldGrid>
          )}
          <CanvasDivider title="SEO metadata" />
          <FieldGrid>
            <TextField
              label="SEO title"
              value={service.detail.seo.title}
              onChange={(title) => setDetail({ seo: { ...service.detail!.seo, title } })}
              required
            />
            <TextField
              label="SEO description"
              value={service.detail.seo.description}
              onChange={(description) => setDetail({ seo: { ...service.detail!.seo, description } })}
              required
            />
          </FieldGrid>
        </>
      )}

      {service?.detail && activeId === "features" && (
        <>
          <FieldGrid>
            <TextField label="Features eyebrow" value={service.detail.featuresEyebrow} onChange={(featuresEyebrow) => setDetail({ featuresEyebrow })} />
            <TextField label="Features heading" value={service.detail.featuresHeading} onChange={(featuresHeading) => setDetail({ featuresHeading })} />
          </FieldGrid>
          <TextField label="Features lead" value={service.detail.featuresLead} onChange={(featuresLead) => setDetail({ featuresLead })} />
          <FeatureList label="Feature" items={service.detail.features} onChange={(features) => setDetail({ features })} />

          <CanvasDivider title="Approach" />
          <FieldGrid>
            <TextField label="Approach eyebrow" value={service.detail.approachEyebrow} onChange={(approachEyebrow) => setDetail({ approachEyebrow })} />
            <TextField label="Approach heading" value={service.detail.approachHeading} onChange={(approachHeading) => setDetail({ approachHeading })} />
          </FieldGrid>
          <TextField label="Approach lead" value={service.detail.approachLead} onChange={(approachLead) => setDetail({ approachLead })} />
          <FeatureList label="Step" items={service.detail.approach} onChange={(approach) => setDetail({ approach })} />

          {(service.detail.projectsHeading || service.detail.interestHeading) && (
            <>
              <CanvasDivider title="Additional section labels" />
              <FieldGrid>
                <TextField label="Projects eyebrow" value={service.detail.projectsEyebrow} onChange={(projectsEyebrow) => setDetail({ projectsEyebrow })} />
                <TextField label="Projects heading" value={service.detail.projectsHeading} onChange={(projectsHeading) => setDetail({ projectsHeading })} />
                <TextField label="Interest heading" value={service.detail.interestHeading} onChange={(interestHeading) => setDetail({ interestHeading })} />
                <TextField label="Interest lead" value={service.detail.interestLead} onChange={(interestLead) => setDetail({ interestLead })} />
              </FieldGrid>
            </>
          )}
        </>
      )}

      {service?.detail && activeId === "faqs" && (
        <TabbedRepeatableEditor
          itemLabel="FAQ"
          addLabel="Add FAQ"
          items={service.detail.faqs}
          onChange={(faqs) => setDetail({ faqs })}
          maxItems={20}
          itemTitle={(faq) => faq.question}
          createItem={() => ({ id: newItemId("faq"), question: "", answer: "" })}
          renderItem={(faq, set) => (
            <>
              <TextField label="Question" value={faq.question} onChange={(question) => set({ ...faq, question })} required />
              <TextAreaField label="Answer" value={faq.answer} onChange={(answer) => set({ ...faq, answer })} rows={3} required />
            </>
          )}
        />
      )}
    </SectionEditorShell>
    <ConfirmDialog
      open={pendingServiceIndex !== null}
      onOpenChange={(open) => {
        if (!open) setPendingServiceIndex(null);
      }}
      title="Discard unsaved changes?"
      description="You have unsaved edits for this service. Discard them and switch services?"
      cancelLabel="Keep Editing"
      confirmLabel="Discard"
      variant="destructive"
      onConfirm={handleConfirmSwitchService}
    />
    </>
  );
}
