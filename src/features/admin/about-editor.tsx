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
} from "@/components/admin/section-view";
import type { AboutPageEditorInput } from "@/types/admin";

const VISION_ICONS = [
  { value: "compass", label: "Compass" },
  { value: "target", label: "Target" },
] as const;

const COMMITMENT_ICONS = [
  { value: "planning", label: "Planning" },
  { value: "communication", label: "Communication" },
  { value: "support", label: "Support" },
  { value: "value", label: "Value" },
] as const;

const BADGE_TONES = [
  { value: "primary", label: "Forest Green" },
  { value: "electric", label: "Electric Violet" },
] as const;

type AboutSectionId = "banner" | "story" | "journey" | "vision-mission" | "commitments" | "cta";

export function AboutEditor({
  initial,
  save,
}: {
  initial: AboutPageEditorInput;
  save: SaveAction<AboutPageEditorInput>;
}) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<AboutSectionId>("banner");

  const labelFor = (options: readonly { value: string; label: string }[], v: string | undefined) =>
    options.find((opt) => opt.value === v)?.label ?? v;

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "banner",
      label: "Banner & SEO",
      description: "Page banner heading, lead copy, and search metadata.",
    },
    {
      id: "story",
      label: "Company Story",
      description: "Headline, narrative, and featured image on the About page.",
    },
    {
      id: "journey",
      label: "Our Journey",
      description: "Section introduction and timeline milestones.",
      count: value.journey.milestones.length,
    },
    {
      id: "vision-mission",
      label: "Vision & Mission",
      description: "Section heading, imagery, and editorial vision/mission cards.",
      count: value.visionMission.items.length,
    },
    {
      id: "commitments",
      label: "Core Values",
      description: "Section introduction and individual commitment items.",
      count: value.commitments.items.length,
    },
    {
      id: "cta",
      label: "Closing CTA",
      description: "Optional text override for the shared closing contact banner.",
    },
  ];

  const viewContent = (
    <>
      {activeId === "banner" && (
        <>
          <ViewField label="Banner heading" value={value.banner.heading} as="heading" />
          <ViewField label="Banner lead" value={value.banner.lead} as="body" />
          <ViewDivider title="SEO metadata" />
          <ViewField label="SEO title" value={value.seo.title} />
          <ViewField label="SEO description" value={value.seo.description} as="body" />
        </>
      )}

      {activeId === "story" && (
        <>
          <ViewField label="Eyebrow" value={value.story.eyebrow} />
          <ViewGrid>
            <ViewField label="Heading" value={value.story.headingLead} as="heading" />
            <ViewField label="Heading accent" value={value.story.headingAccent} as="accent" />
          </ViewGrid>
          <ViewField label="Story" value={value.story.description} as="body" />
          <ViewImage label="Story image" value={value.story.image} />
        </>
      )}

      {activeId === "journey" && (
        <>
          <ViewField label="Eyebrow" value={value.journey.eyebrow} />
          <ViewGrid>
            <ViewField label="Heading" value={value.journey.headingLead} as="heading" />
            <ViewField label="Heading accent" value={value.journey.headingAccent} as="accent" />
          </ViewGrid>
          <ViewField label="Lead" value={value.journey.lead} as="body" />
          <ViewDivider title="Milestones" />
          <ViewItemSwitcher
            itemLabel="Milestone"
            items={value.journey.milestones}
            itemTitle={(item) => `${item.badge} ${item.title}`.trim()}
            renderItem={(item) => (
              <>
                <ViewGrid>
                  <ViewField label="Badge" value={item.badge} />
                  <ViewField label="Badge tone" value={labelFor(BADGE_TONES, item.badgeTone)} />
                </ViewGrid>
                <ViewField label="Title" value={item.title} as="heading" />
                <ViewField label="Description" value={item.description} as="body" />
                <ViewImage label="Image" value={item.image} />
              </>
            )}
          />
        </>
      )}

      {activeId === "vision-mission" && (
        <>
          <ViewField label="Eyebrow" value={value.visionMission.eyebrow} />
          <ViewGrid>
            <ViewField label="Heading" value={value.visionMission.headingLead} as="heading" />
            <ViewField label="Heading accent" value={value.visionMission.headingAccent} as="accent" />
          </ViewGrid>
          <ViewImage label="Section image" value={value.visionMission.image} />
          <ViewDivider title="Cards" />
          <ViewItemSwitcher
            itemLabel="Card"
            items={value.visionMission.items}
            itemTitle={(item) => item.eyebrow || item.heading}
            renderItem={(item) => (
              <>
                <ViewGrid>
                  <ViewField label="Eyebrow" value={item.eyebrow} />
                  <ViewField label="Icon" value={labelFor(VISION_ICONS, item.icon)} />
                </ViewGrid>
                <ViewField label="Heading" value={item.heading} as="heading" />
                <ViewField label="Description" value={item.description} as="body" />
              </>
            )}
          />
        </>
      )}

      {activeId === "commitments" && (
        <>
          <ViewField label="Eyebrow" value={value.commitments.eyebrow} />
          <ViewGrid>
            <ViewField label="Heading" value={value.commitments.headingLead} as="heading" />
            <ViewField label="Heading accent" value={value.commitments.headingAccent} as="accent" />
          </ViewGrid>
          <ViewField label="Lead" value={value.commitments.lead} as="body" />
          <ViewDivider title="Values & commitments" />
          <ViewItemSwitcher
            itemLabel="Value"
            items={value.commitments.items}
            itemTitle={(item) => item.title}
            renderItem={(item) => (
              <>
                <ViewGrid>
                  <ViewField label="Title" value={item.title} as="heading" />
                  <ViewField label="Icon" value={labelFor(COMMITMENT_ICONS, item.icon)} />
                </ViewGrid>
                <ViewField label="Description" value={item.description} as="body" />
              </>
            )}
          />
        </>
      )}

      {activeId === "cta" && (
        <>
          <ViewField
            label="Eyebrow override"
            value={value.contactCta?.eyebrow}
            empty="Uses default homepage Closing CTA copy"
          />
          <ViewField
            label="Heading override"
            value={value.contactCta?.heading}
            as="heading"
            empty="Uses default homepage Closing CTA copy"
          />
          <ViewField
            label="Lead override"
            value={value.contactCta?.lead}
            as="body"
            empty="Uses default homepage Closing CTA copy"
          />
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as AboutSectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      view={viewContent}
    >
      {activeId === "banner" && (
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
            rows={3}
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

      {activeId === "story" && (
        <>
          <TextField
            label="Eyebrow"
            value={value.story.eyebrow}
            onChange={(v) => update((d) => void (d.story.eyebrow = v))}
            required
          />
          <FieldGrid>
            <TextField
              label="Heading"
              value={value.story.headingLead}
              onChange={(v) => update((d) => void (d.story.headingLead = v))}
              required
            />
            <TextField
              label="Heading accent (italic)"
              value={value.story.headingAccent}
              onChange={(v) => update((d) => void (d.story.headingAccent = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Story"
            value={value.story.description}
            onChange={(v) => update((d) => void (d.story.description = v))}
            rows={6}
            required
          />
          <FlatImageField
            label="Story image"
            value={value.story.image}
            onChange={(v) => update((d) => void (d.story.image = v))}
          />
        </>
      )}

      {activeId === "journey" && (
        <>
          <TextField
            label="Eyebrow"
            value={value.journey.eyebrow}
            onChange={(v) => update((d) => void (d.journey.eyebrow = v))}
            required
          />
          <FieldGrid>
            <TextField
              label="Heading"
              value={value.journey.headingLead}
              onChange={(v) => update((d) => void (d.journey.headingLead = v))}
              required
            />
            <TextField
              label="Heading accent (italic)"
              value={value.journey.headingAccent}
              onChange={(v) => update((d) => void (d.journey.headingAccent = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.journey.lead}
            onChange={(v) => update((d) => void (d.journey.lead = v))}
            rows={2}
            required
          />
          <CanvasDivider title="Milestones" />
          <TabbedRepeatableEditor
            itemLabel="Milestone"
            addLabel="Add Milestone"
            items={value.journey.milestones}
            maxItems={12}
            onChange={(items) => update((d) => void (d.journey.milestones = items))}
            itemTitle={(item) => `${item.badge} ${item.title}`.trim()}
            createItem={() => ({
              id: newItemId("milestone"),
              badge: "",
              badgeTone: "primary" as const,
              title: "",
              description: "",
              image: emptyImage(),
            })}
            renderItem={(item, set) => (
              <>
                <FieldGrid>
                  <TextField
                    label="Badge"
                    value={item.badge}
                    onChange={(badge) => set({ ...item, badge })}
                    required
                  />
                  <SelectField
                    label="Badge tone"
                    value={item.badgeTone}
                    options={BADGE_TONES}
                    onChange={(badgeTone) => set({ ...item, badgeTone: badgeTone ?? "primary" })}
                  />
                </FieldGrid>
                <TextField
                  label="Title"
                  value={item.title}
                  onChange={(title) => set({ ...item, title })}
                  required
                />
                <TextAreaField
                  label="Description"
                  value={item.description}
                  onChange={(description) => set({ ...item, description })}
                  rows={3}
                  required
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

      {activeId === "vision-mission" && (
        <>
          <TextField
            label="Eyebrow"
            value={value.visionMission.eyebrow}
            onChange={(v) => update((d) => void (d.visionMission.eyebrow = v))}
            required
          />
          <FieldGrid>
            <TextField
              label="Heading"
              value={value.visionMission.headingLead}
              onChange={(v) => update((d) => void (d.visionMission.headingLead = v))}
              required
            />
            <TextField
              label="Heading accent (italic)"
              value={value.visionMission.headingAccent}
              onChange={(v) => update((d) => void (d.visionMission.headingAccent = v))}
              required
            />
          </FieldGrid>
          <FlatImageField
            label="Section image"
            value={value.visionMission.image}
            onChange={(v) => update((d) => void (d.visionMission.image = v))}
          />
          <CanvasDivider title="Cards" />
          <TabbedRepeatableEditor
            itemLabel="Card"
            addLabel="Add Card"
            items={value.visionMission.items}
            maxItems={4}
            onChange={(items) => update((d) => void (d.visionMission.items = items))}
            itemTitle={(item) => item.eyebrow || item.heading}
            createItem={() => ({
              id: newItemId("vision"),
              eyebrow: "",
              heading: "",
              description: "",
              icon: "compass" as const,
            })}
            renderItem={(item, set) => (
              <>
                <FieldGrid>
                  <TextField
                    label="Eyebrow"
                    value={item.eyebrow}
                    onChange={(eyebrow) => set({ ...item, eyebrow })}
                    required
                  />
                  <SelectField
                    label="Icon"
                    value={item.icon}
                    options={VISION_ICONS}
                    onChange={(icon) => set({ ...item, icon: icon ?? "compass" })}
                  />
                </FieldGrid>
                <TextField
                  label="Heading"
                  value={item.heading}
                  onChange={(heading) => set({ ...item, heading })}
                  required
                />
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

      {activeId === "commitments" && (
        <>
          <TextField
            label="Eyebrow"
            value={value.commitments.eyebrow}
            onChange={(v) => update((d) => void (d.commitments.eyebrow = v))}
            required
          />
          <FieldGrid>
            <TextField
              label="Heading"
              value={value.commitments.headingLead}
              onChange={(v) => update((d) => void (d.commitments.headingLead = v))}
              required
            />
            <TextField
              label="Heading accent (italic)"
              value={value.commitments.headingAccent}
              onChange={(v) => update((d) => void (d.commitments.headingAccent = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.commitments.lead}
            onChange={(v) => update((d) => void (d.commitments.lead = v))}
            rows={2}
            required
          />

          <CanvasDivider
            title="Values & commitments"
            description="Select a tab to edit one commitment at a time."
          />
          <TabbedRepeatableEditor
            itemLabel="Value"
            addLabel="Add Value"
            items={value.commitments.items}
            maxItems={8}
            onChange={(items) => update((d) => void (d.commitments.items = items))}
            itemTitle={(item) => item.title}
            createItem={() => ({
              id: newItemId("commitment"),
              title: "",
              description: "",
              icon: "planning" as const,
            })}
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
                    options={COMMITMENT_ICONS}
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

      {activeId === "cta" && (
        <>
          <TextField
            label="Eyebrow override"
            value={value.contactCta?.eyebrow}
            onChange={(v) => update((d) => void (d.contactCta = { ...d.contactCta, eyebrow: v }))}
            hint="Leave empty to use the default homepage Closing CTA copy."
          />
          <TextField
            label="Heading override"
            value={value.contactCta?.heading}
            onChange={(v) => update((d) => void (d.contactCta = { ...d.contactCta, heading: v }))}
          />
          <TextAreaField
            label="Lead override"
            value={value.contactCta?.lead}
            onChange={(v) => update((d) => void (d.contactCta = { ...d.contactCta, lead: v }))}
            rows={3}
          />
        </>
      )}
    </SectionEditorShell>
  );
}
