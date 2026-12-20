"use client";

import { useState } from "react";
import {
  emptyImage,
  FieldGrid,
  newItemId,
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
  ViewLinkPill,
  ViewPillList,
  ViewStatusPill,
} from "@/components/admin/section-view";
import type { HomePageEditorInput } from "@/types/admin";
import type { ActionLink } from "@/types/content";

const VALUE_ICONS = [
  { value: "land", label: "Land" },
  { value: "location", label: "Location" },
  { value: "building", label: "Building" },
] as const;

const WHY_ICONS = [
  { value: "planning", label: "Planning" },
  { value: "region", label: "Region" },
  { value: "future", label: "Future" },
] as const;

const PROCESS_ICONS = [
  { value: "study", label: "Study" },
  { value: "planning", label: "Planning" },
  { value: "execution", label: "Execution" },
  { value: "support", label: "Support" },
] as const;

const GALLERY_PLACEMENTS = [
  { value: "slot-1-tall-left", label: "Slot 1 — Tall Left" },
  { value: "slot-2-top-mid", label: "Slot 2 — Top Middle" },
  { value: "slot-3-wide-top-right", label: "Slot 3 — Wide Top Right" },
  { value: "slot-4-mid-left", label: "Slot 4 — Mid Left" },
  { value: "slot-5-mid-center", label: "Slot 5 — Mid Center" },
  { value: "slot-6-tall-right", label: "Slot 6 — Tall Right" },
  { value: "slot-7-wide-bottom-left", label: "Slot 7 — Wide Bottom Left" },
  { value: "slot-8-bottom-center", label: "Slot 8 — Bottom Center" },
] as const;

type HomeSectionId =
  | "hero"
  | "intro"
  | "stats"
  | "services"
  | "projects"
  | "why"
  | "process"
  | "gallery"
  | "reviews"
  | "contact"
  | "seo";

function ActionFields({
  label,
  value,
  onChange,
}: {
  label: string;
  value: ActionLink;
  onChange: (next: ActionLink) => void;
}) {
  return (
    <FieldGrid>
      <TextField
        label={`${label} text`}
        value={value.label}
        onChange={(text) => onChange({ ...value, label: text })}
        required
      />
      <TextField
        label={`${label} link`}
        value={value.href}
        onChange={(href) => onChange({ ...value, href })}
        required
        hint="/path or https://"
      />
    </FieldGrid>
  );
}

export function HomeEditor({
  initial,
  save,
}: {
  initial: HomePageEditorInput;
  save: SaveAction<HomePageEditorInput>;
}) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<HomeSectionId>("hero");

  const labelFor = (options: readonly { value: string; label: string }[], v: string | undefined) =>
    options.find((opt) => opt.value === v)?.label ?? v;

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "hero",
      label: "Hero Carousel",
      description: "Full-screen slides shown at the top of the homepage.",
      count: value.heroSlides.length,
    },
    {
      id: "intro",
      label: "Company Intro",
      description: "Introduction block, vision statement, CTA, and core pillars below the hero.",
    },
    {
      id: "stats",
      label: "Key Highlights",
      description: "Figures displayed in the Forest Green stats band. Only publish verified numbers.",
      count: value.stats.length,
    },
    {
      id: "services",
      label: "Services Section",
      description: "Heading, accent, description, and action button for the services showcase.",
    },
    {
      id: "projects",
      label: "Projects Section",
      description: "Heading, location chips, and button labels for the featured developments deck.",
    },
    {
      id: "why",
      label: "Why Vijayanth",
      description: "Regional focus card, feature points, and editorial image.",
      count: value.whyVijayanth.features.length,
    },
    {
      id: "process",
      label: "Process",
      description: "Step-by-step development process section.",
      count: value.process.steps.length,
    },
    {
      id: "gallery",
      label: "Gallery Strip",
      description: "Homepage gallery bento grid copy, disclosure, and visual slots.",
      count: value.gallerySection.items.length,
    },
    {
      id: "reviews",
      label: "Reviews Section",
      description: "Heading, copy, and action button for Google reviews.",
    },
    {
      id: "contact",
      label: "Closing CTA",
      description: "Shared closing enquiry banner used across the homepage and inner pages.",
    },
    {
      id: "seo",
      label: "SEO Metadata",
      description: "Search engine title and description for the homepage.",
    },
  ];

  const viewContent = (
    <>
      {activeId === "hero" && (
        <ViewItemSwitcher
          itemLabel="Slide"
          items={value.heroSlides}
          itemTitle={(slide) => `${slide.headlineLead} ${slide.headlineAccent}`.trim()}
          renderItem={(slide) => (
            <>
              <ViewField label="Eyebrow" value={slide.eyebrow} />
              <ViewGrid>
                <ViewField label="Headline" value={slide.headlineLead} as="heading" />
                <ViewField label="Headline accent" value={slide.headlineAccent} as="accent" />
              </ViewGrid>
              <ViewField label="Description" value={slide.description} as="body" />
              <ViewDivider title="Buttons" />
              <ViewGrid>
                <ViewLinkPill label="Primary button" action={slide.primaryAction} />
                <ViewLinkPill label="Secondary button" action={slide.secondaryAction} />
              </ViewGrid>
              <ViewImage label="Background image" value={slide.image} />
            </>
          )}
        />
      )}

      {activeId === "intro" && (
        <>
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.intro.eyebrow} />
            <ViewField label="Heading" value={value.intro.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.intro.lead} as="body" />
          <ViewField label="Description" value={value.intro.description} as="body" />
          <ViewLinkPill label="Intro button" action={value.intro.action} />
          <ViewImage label="Intro image" value={value.intro.image} />
          <ViewDivider title="Vision statement" />
          <ViewGrid>
            <ViewField label="Vision eyebrow" value={value.intro.vision.eyebrow} />
            <ViewField label="Vision heading" value={value.intro.vision.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Vision description" value={value.intro.vision.description} as="body" />
          <ViewDivider title="Core pillars" />
          <ViewItemSwitcher
            itemLabel="Value"
            items={value.intro.values}
            itemTitle={(item) => item.label}
            renderItem={(item) => (
              <ViewGrid>
                <ViewField label="Label" value={item.label} as="heading" />
                <ViewField label="Icon" value={labelFor(VALUE_ICONS, item.icon)} />
              </ViewGrid>
            )}
          />
        </>
      )}

      {activeId === "stats" && (
        <ViewItemSwitcher
          itemLabel="Stat"
          items={value.stats}
          itemTitle={(stat) => `${stat.value} ${stat.label}`.trim()}
          renderItem={(stat) => (
            <>
              <ViewGrid>
                <ViewField
                  label="Value"
                  value={`${stat.value}${stat.isMinimum ? "+" : ""}`}
                  as="heading"
                />
                <ViewField label="Label" value={stat.label} />
              </ViewGrid>
              <ViewField label="Description" value={stat.description} as="body" />
              <ViewStatusPill
                label="Minimum milestone (“+” suffix)"
                checked={stat.isMinimum}
                onLabel="Shown"
                offLabel="Hidden"
              />
            </>
          )}
        />
      )}

      {activeId === "services" && (
        <>
          <ViewField label="Eyebrow" value={value.servicesSection.eyebrow} />
          <ViewGrid>
            <ViewField label="Heading" value={value.servicesSection.heading} as="heading" />
            <ViewField label="Heading accent" value={value.servicesSection.headingAccent} as="accent" />
          </ViewGrid>
          <ViewField label="Lead" value={value.servicesSection.lead} as="body" />
          <ViewDivider title="Action button" />
          <ViewLinkPill label="Section button" action={value.servicesSection.action} />
        </>
      )}

      {activeId === "projects" && (
        <>
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.projectsSection.eyebrow} />
            <ViewField label="Heading" value={value.projectsSection.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.projectsSection.lead} as="body" />
          <ViewField label="Default card button label" value={value.projectsSection.defaultActionLabel} />
          <ViewDivider title="Location highlights" />
          <ViewPillList label="Locations" items={value.projectsSection.locations} />
          <ViewDivider title="Action button" />
          <ViewLinkPill label="Section button" action={value.projectsSection.action} />
        </>
      )}

      {activeId === "why" && (
        <>
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.whyVijayanth.eyebrow} />
            <ViewField label="Heading" value={value.whyVijayanth.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.whyVijayanth.lead} as="body" />
          <ViewImage label="Featured image" value={value.whyVijayanth.image} />
          <ViewDivider title="Location badge card" />
          <ViewGrid>
            <ViewField label="Title" value={value.whyVijayanth.locationCard.title} />
            <ViewField label="Subtitle" value={value.whyVijayanth.locationCard.subtitle} />
          </ViewGrid>
          <ViewDivider title="Feature highlights" />
          <ViewItemSwitcher
            itemLabel="Feature"
            items={value.whyVijayanth.features}
            itemTitle={(item) => item.title}
            renderItem={(item) => (
              <>
                <ViewGrid>
                  <ViewField label="Title" value={item.title} as="heading" />
                  <ViewField label="Icon" value={labelFor(WHY_ICONS, item.icon)} />
                </ViewGrid>
                <ViewField label="Description" value={item.description} as="body" />
              </>
            )}
          />
        </>
      )}

      {activeId === "process" && (
        <>
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.process.eyebrow} />
            <ViewField label="Heading" value={value.process.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.process.lead} as="body" />
          {value.process.image && <ViewImage label="Process image" value={value.process.image} />}
          <ViewDivider title="Steps" />
          <ViewItemSwitcher
            itemLabel="Step"
            items={value.process.steps}
            itemTitle={(step) => `${step.stepNumber} ${step.title}`.trim()}
            renderItem={(step) => (
              <>
                <ViewGrid>
                  <ViewField label="Step number" value={step.stepNumber} as="heading" />
                  <ViewField label="Icon" value={labelFor(PROCESS_ICONS, step.icon)} />
                </ViewGrid>
                <ViewField label="Title" value={step.title} as="heading" />
                <ViewField label="Description" value={step.description} as="body" />
              </>
            )}
          />
        </>
      )}

      {activeId === "gallery" && (
        <>
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.gallerySection.eyebrow} />
            <ViewField label="Heading" value={value.gallerySection.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.gallerySection.lead} as="body" />
          <ViewField label="Visual disclosure" value={value.gallerySection.visualDisclosure} />
          <ViewLinkPill label="View gallery button" action={value.gallerySection.action} />
          <ViewDivider title="Homepage gallery items" />
          <ViewItemSwitcher
            itemLabel="Image"
            items={value.gallerySection.items}
            itemTitle={(item) => item.caption}
            renderItem={(item) => (
              <>
                <ViewGrid>
                  <ViewField label="Caption" value={item.caption} as="heading" />
                  <ViewField label="Grid placement" value={labelFor(GALLERY_PLACEMENTS, item.placement)} />
                </ViewGrid>
                <ViewStatusPill
                  label="Illustrative visual"
                  checked={item.isIllustrative}
                  onLabel="Illustrative"
                  offLabel="Real photo"
                />
                <ViewImage label="Image" value={item.image} />
              </>
            )}
          />
        </>
      )}

      {activeId === "reviews" && (
        <>
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.reviewsSection.eyebrow} />
            <ViewField label="Heading" value={value.reviewsSection.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.reviewsSection.lead} as="body" />
          <ViewLinkPill label="Reviews button" action={value.reviewsSection.action} />
        </>
      )}

      {activeId === "contact" && (
        <>
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.contact.eyebrow} />
            <ViewField label="Heading" value={value.contact.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.contact.lead} as="body" />
          <ViewField label="Address label" value={value.contact.addressLabel} />
          <ViewDivider title="Buttons" />
          <ViewGrid>
            <ViewLinkPill label="Primary button" action={value.contact.primaryAction} />
            <ViewLinkPill label="Secondary button" action={value.contact.secondaryAction} />
          </ViewGrid>
          {value.contact.image && <ViewImage label="Background image" value={value.contact.image} />}
        </>
      )}

      {activeId === "seo" && (
        <>
          <ViewField label="SEO title" value={value.seo.title} as="heading" />
          <ViewField label="SEO description" value={value.seo.description} as="body" />
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as HomeSectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      view={viewContent}
    >
      {activeId === "hero" && (
        <TabbedRepeatableEditor
          itemLabel="Slide"
          addLabel="Add Slide"
          items={value.heroSlides}
          minItems={1}
          maxItems={8}
          onChange={(items) => update((d) => void (d.heroSlides = items))}
          itemTitle={(slide) => `${slide.headlineLead} ${slide.headlineAccent}`.trim()}
          createItem={() => ({
            id: newItemId("slide"),
            eyebrow: "",
            headlineLead: "",
            headlineAccent: "",
            description: "",
            primaryAction: { label: "Explore Projects", href: "/projects" },
            secondaryAction: { label: "Contact Us", href: "/contact" },
            image: emptyImage(),
          })}
          renderItem={(slide, set) => (
            <>
              <TextField
                label="Eyebrow"
                value={slide.eyebrow}
                onChange={(eyebrow) => set({ ...slide, eyebrow })}
                required
              />
              <FieldGrid>
                <TextField
                  label="Headline"
                  value={slide.headlineLead}
                  onChange={(headlineLead) => set({ ...slide, headlineLead })}
                  required
                />
                <TextField
                  label="Headline accent (italic)"
                  value={slide.headlineAccent}
                  onChange={(headlineAccent) => set({ ...slide, headlineAccent })}
                  required
                />
              </FieldGrid>
              <TextAreaField
                label="Description"
                value={slide.description}
                onChange={(description) => set({ ...slide, description })}
                rows={3}
                required
              />
              <CanvasDivider title="Buttons" />
              <ActionFields
                label="Primary button"
                value={slide.primaryAction}
                onChange={(primaryAction) => set({ ...slide, primaryAction })}
              />
              <ActionFields
                label="Secondary button"
                value={slide.secondaryAction}
                onChange={(secondaryAction) => set({ ...slide, secondaryAction })}
              />
              <FlatImageField
                label="Background image"
                value={slide.image}
                onChange={(image) => set({ ...slide, image })}
              />
            </>
          )}
        />
      )}

      {activeId === "intro" && (
        <>
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.intro.eyebrow}
              onChange={(v) => update((d) => void (d.intro.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.intro.heading}
              onChange={(v) => update((d) => void (d.intro.heading = v))}
              required
            />
          </FieldGrid>
          <TextField
            label="Lead"
            value={value.intro.lead}
            onChange={(v) => update((d) => void (d.intro.lead = v))}
          />
          <TextAreaField
            label="Description"
            value={value.intro.description}
            onChange={(v) => update((d) => void (d.intro.description = v))}
            rows={5}
            required
          />
          <ActionFields
            label="Intro button"
            value={value.intro.action}
            onChange={(action) => update((d) => void (d.intro.action = action))}
          />
          <FlatImageField
            label="Intro image"
            value={value.intro.image}
            onChange={(v) => update((d) => void (d.intro.image = v))}
          />

          <CanvasDivider
            title="Vision statement"
            description="Highlighted vision note paired with the introduction."
          />
          <FieldGrid>
            <TextField
              label="Vision eyebrow"
              value={value.intro.vision.eyebrow}
              onChange={(v) => update((d) => void (d.intro.vision.eyebrow = v))}
              required
            />
            <TextField
              label="Vision heading"
              value={value.intro.vision.heading}
              onChange={(v) => update((d) => void (d.intro.vision.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Vision description"
            value={value.intro.vision.description}
            onChange={(v) => update((d) => void (d.intro.vision.description = v))}
            rows={2}
            required
          />

          <CanvasDivider
            title="Core pillars"
            description="Short value highlights shown below the introduction."
          />
          <TabbedRepeatableEditor
            itemLabel="Value"
            addLabel="Add Value"
            items={value.intro.values}
            maxItems={6}
            onChange={(items) => update((d) => void (d.intro.values = items))}
            itemTitle={(item) => item.label}
            createItem={() => ({ id: newItemId("value"), label: "", icon: "land" as const })}
            renderItem={(item, set) => (
              <FieldGrid>
                <TextField
                  label="Label"
                  value={item.label}
                  onChange={(label) => set({ ...item, label })}
                  required
                />
                <SelectField
                  label="Icon"
                  value={item.icon}
                  options={VALUE_ICONS}
                  onChange={(icon) => set({ ...item, icon: icon ?? "land" })}
                />
              </FieldGrid>
            )}
          />
        </>
      )}

      {activeId === "stats" && (
        <TabbedRepeatableEditor
          itemLabel="Stat"
          addLabel="Add Stat"
          items={value.stats}
          maxItems={8}
          onChange={(items) => update((d) => void (d.stats = items))}
          itemTitle={(stat) => `${stat.value} ${stat.label}`.trim()}
          createItem={() => ({
            id: newItemId("stat"),
            value: "",
            label: "",
            description: "",
            isMinimum: false,
          })}
          renderItem={(stat, set) => (
            <>
              <FieldGrid>
                <TextField
                  label="Value"
                  value={stat.value}
                  onChange={(v) => set({ ...stat, value: v })}
                  required
                />
                <TextField
                  label="Label"
                  value={stat.label}
                  onChange={(label) => set({ ...stat, label })}
                  required
                />
              </FieldGrid>
              <TextField
                label="Description"
                value={stat.description}
                onChange={(description) => set({ ...stat, description })}
                required
              />
              <FlatToggleField
                label="Show “+” after the value"
                description="Enable when the figure represents a minimum milestone."
                checked={stat.isMinimum}
                onChange={(isMinimum) => set({ ...stat, isMinimum })}
              />
            </>
          )}
        />
      )}

      {activeId === "services" && (
        <>
          <TextField
            label="Eyebrow"
            value={value.servicesSection.eyebrow}
            onChange={(v) => update((d) => void (d.servicesSection.eyebrow = v))}
            required
          />
          <FieldGrid>
            <TextField
              label="Heading"
              value={value.servicesSection.heading}
              onChange={(v) => update((d) => void (d.servicesSection.heading = v))}
              required
            />
            <TextField
              label="Heading accent (italic)"
              value={value.servicesSection.headingAccent}
              onChange={(v) => update((d) => void (d.servicesSection.headingAccent = v))}
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.servicesSection.lead}
            onChange={(v) => update((d) => void (d.servicesSection.lead = v))}
            rows={3}
          />
          <CanvasDivider title="Action button" />
          <ActionFields
            label="Section button"
            value={value.servicesSection.action}
            onChange={(action) => update((d) => void (d.servicesSection.action = action))}
          />
        </>
      )}

      {activeId === "projects" && (
        <>
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.projectsSection.eyebrow}
              onChange={(v) => update((d) => void (d.projectsSection.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.projectsSection.heading}
              onChange={(v) => update((d) => void (d.projectsSection.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.projectsSection.lead}
            onChange={(v) => update((d) => void (d.projectsSection.lead = v))}
            rows={3}
          />
          <TextField
            label="Default card button label"
            value={value.projectsSection.defaultActionLabel}
            onChange={(v) => update((d) => void (d.projectsSection.defaultActionLabel = v))}
            required
          />
          <CanvasDivider title="Location highlights" />
          <StringListField
            label="Location"
            items={value.projectsSection.locations}
            maxItems={20}
            addLabel="Add location"
            onChange={(locations) => update((d) => void (d.projectsSection.locations = locations))}
          />
          <CanvasDivider title="Action button" />
          <ActionFields
            label="Section button"
            value={value.projectsSection.action}
            onChange={(action) => update((d) => void (d.projectsSection.action = action))}
          />
        </>
      )}

      {activeId === "why" && (
        <>
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.whyVijayanth.eyebrow}
              onChange={(v) => update((d) => void (d.whyVijayanth.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.whyVijayanth.heading}
              onChange={(v) => update((d) => void (d.whyVijayanth.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.whyVijayanth.lead}
            onChange={(v) => update((d) => void (d.whyVijayanth.lead = v))}
            rows={3}
          />
          <FlatImageField
            label="Featured image"
            value={value.whyVijayanth.image}
            onChange={(image) => update((d) => void (d.whyVijayanth.image = image))}
          />
          <CanvasDivider title="Location badge card" />
          <FieldGrid>
            <TextField
              label="Title"
              value={value.whyVijayanth.locationCard.title}
              onChange={(v) => update((d) => void (d.whyVijayanth.locationCard.title = v))}
              required
            />
            <TextField
              label="Subtitle"
              value={value.whyVijayanth.locationCard.subtitle}
              onChange={(v) => update((d) => void (d.whyVijayanth.locationCard.subtitle = v))}
              required
            />
          </FieldGrid>
          <CanvasDivider title="Feature highlights" />
          <TabbedRepeatableEditor
            itemLabel="Feature"
            addLabel="Add Feature"
            items={value.whyVijayanth.features}
            maxItems={8}
            onChange={(items) => update((d) => void (d.whyVijayanth.features = items))}
            itemTitle={(item) => item.title}
            createItem={() => ({ id: newItemId("why"), title: "", description: "", icon: "planning" as const })}
            renderItem={(item, set) => (
              <>
                <FieldGrid>
                  <TextField
                    label="Title"
                    value={item.title}
                    onChange={(title) => set({ ...item, title })}
                    required
                  />
                  <SelectField
                    label="Icon"
                    value={item.icon}
                    options={WHY_ICONS}
                    onChange={(icon) => set({ ...item, icon: icon ?? "planning" })}
                  />
                </FieldGrid>
                <TextAreaField
                  label="Description"
                  value={item.description}
                  onChange={(description) => set({ ...item, description })}
                  rows={3}
                  required
                />
              </>
            )}
          />
        </>
      )}

      {activeId === "process" && (
        <>
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.process.eyebrow}
              onChange={(v) => update((d) => void (d.process.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.process.heading}
              onChange={(v) => update((d) => void (d.process.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.process.lead}
            onChange={(v) => update((d) => void (d.process.lead = v))}
            rows={3}
          />
          {value.process.image && (
            <FlatImageField
              label="Process image"
              value={value.process.image}
              onChange={(image) => update((d) => void (d.process.image = image))}
            />
          )}
          <CanvasDivider title="Steps" />
          <TabbedRepeatableEditor
            itemLabel="Step"
            addLabel="Add Step"
            items={value.process.steps}
            maxItems={8}
            onChange={(items) => update((d) => void (d.process.steps = items))}
            itemTitle={(step) => `${step.stepNumber} ${step.title}`.trim()}
            createItem={() => ({
              id: newItemId("step"),
              stepNumber: String(value.process.steps.length + 1).padStart(2, "0"),
              title: "",
              description: "",
              icon: "planning" as const,
            })}
            renderItem={(step, set) => (
              <>
                <FieldGrid>
                  <TextField
                    label="Step number"
                    value={step.stepNumber}
                    onChange={(stepNumber) => set({ ...step, stepNumber })}
                    required
                  />
                  <SelectField
                    label="Icon"
                    value={step.icon}
                    options={PROCESS_ICONS}
                    onChange={(icon) => set({ ...step, icon: icon ?? "planning" })}
                  />
                </FieldGrid>
                <TextField
                  label="Title"
                  value={step.title}
                  onChange={(title) => set({ ...step, title })}
                  required
                />
                <TextAreaField
                  label="Description"
                  value={step.description}
                  onChange={(description) => set({ ...step, description })}
                  rows={3}
                  required
                />
              </>
            )}
          />
        </>
      )}

      {activeId === "gallery" && (
        <>
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.gallerySection.eyebrow}
              onChange={(v) => update((d) => void (d.gallerySection.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.gallerySection.heading}
              onChange={(v) => update((d) => void (d.gallerySection.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.gallerySection.lead}
            onChange={(v) => update((d) => void (d.gallerySection.lead = v))}
            rows={2}
          />
          <TextField
            label="Visual disclosure"
            value={value.gallerySection.visualDisclosure}
            onChange={(v) => update((d) => void (d.gallerySection.visualDisclosure = v))}
            required
          />
          <ActionFields
            label="View gallery button"
            value={value.gallerySection.action}
            onChange={(action) => update((d) => void (d.gallerySection.action = action))}
          />
          <CanvasDivider title="Homepage gallery items" />
          <TabbedRepeatableEditor
            itemLabel="Image"
            addLabel="Add Image"
            items={value.gallerySection.items}
            maxItems={12}
            onChange={(items) => update((d) => void (d.gallerySection.items = items))}
            itemTitle={(item) => item.caption}
            createItem={() => ({
              id: newItemId("hg"),
              caption: "",
              image: emptyImage(),
              isIllustrative: false,
              displayOrder: value.gallerySection.items.length + 1,
              placement: "slot-5-mid-center" as const,
            })}
            renderItem={(item, set) => (
              <>
                <FieldGrid>
                  <TextField
                    label="Caption"
                    value={item.caption}
                    onChange={(caption) => set({ ...item, caption })}
                    required
                  />
                  <SelectField
                    label="Grid placement"
                    value={item.placement}
                    options={GALLERY_PLACEMENTS}
                    onChange={(placement) => set({ ...item, placement: placement ?? item.placement })}
                  />
                </FieldGrid>
                <FlatToggleField
                  label="Illustrative visual"
                  checked={item.isIllustrative}
                  onChange={(isIllustrative) => set({ ...item, isIllustrative })}
                />
                <FlatImageField
                  label="Image"
                  value={item.image}
                  onChange={(image) => set({ ...item, image })}
                />
              </>
            )}
          />
        </>
      )}

      {activeId === "reviews" && (
        <>
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.reviewsSection.eyebrow}
              onChange={(v) => update((d) => void (d.reviewsSection.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.reviewsSection.heading}
              onChange={(v) => update((d) => void (d.reviewsSection.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.reviewsSection.lead}
            onChange={(v) => update((d) => void (d.reviewsSection.lead = v))}
            rows={3}
          />
          <ActionFields
            label="Reviews button"
            value={value.reviewsSection.action}
            onChange={(action) => update((d) => void (d.reviewsSection.action = action))}
          />
        </>
      )}

      {activeId === "contact" && (
        <>
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.contact.eyebrow}
              onChange={(v) => update((d) => void (d.contact.eyebrow = v))}
            />
            <TextField
              label="Heading"
              value={value.contact.heading}
              onChange={(v) => update((d) => void (d.contact.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.contact.lead}
            onChange={(v) => update((d) => void (d.contact.lead = v))}
            rows={3}
          />
          <TextField
            label="Address label"
            value={value.contact.addressLabel}
            onChange={(v) => update((d) => void (d.contact.addressLabel = v))}
            required
          />
          <CanvasDivider title="Buttons" />
          <ActionFields
            label="Primary button"
            value={value.contact.primaryAction}
            onChange={(primaryAction) => update((d) => void (d.contact.primaryAction = primaryAction))}
          />
          <ActionFields
            label="Secondary button"
            value={value.contact.secondaryAction}
            onChange={(secondaryAction) => update((d) => void (d.contact.secondaryAction = secondaryAction))}
          />
          {value.contact.image && (
            <FlatImageField
              label="Background image"
              value={value.contact.image}
              onChange={(image) => update((d) => void (d.contact.image = image))}
            />
          )}
        </>
      )}

      {activeId === "seo" && (
        <>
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
