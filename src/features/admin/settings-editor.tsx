"use client";

import { useState } from "react";
import {
  FieldGrid,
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
  ViewStatusPill,
} from "@/components/admin/section-view";
import type { SettingsInput } from "@/types/admin";

const PLATFORM_LABELS = { facebook: "Facebook", instagram: "Instagram", linkedin: "LinkedIn", youtube: "YouTube" } as const;

type SettingsSectionId = "company" | "contact" | "whatsapp" | "social" | "header-footer" | "contact-page";

export function SettingsEditor({ initial, save }: { initial: SettingsInput; save: SaveAction<SettingsInput> }) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<SettingsSectionId>("company");

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "company",
      label: "Company & SEO",
      description: "Brand name, tagline, canonical URL, and default search metadata.",
    },
    {
      id: "contact",
      label: "Contact Details",
      description: "Phone, email, hours, and address shown across the header, footer, and contact page.",
    },
    {
      id: "whatsapp",
      label: "WhatsApp",
      description: "Number and pre-filled message for WhatsApp enquiry buttons.",
    },
    {
      id: "social",
      label: "Social Links",
      description: "Only verified links with an https:// URL are shown publicly.",
      count: value.socialLinks.length,
    },
    {
      id: "header-footer",
      label: "Header & Footer",
      description: "Header CTA button, footer copy, headings, and navigation link lists.",
    },
    {
      id: "contact-page",
      label: "Contact Page",
      description: "Banner, intro, form headings, and SEO for /contact.",
    },
  ];

  const viewContent = (
    <>
      {activeId === "company" && (
        <>
          <ViewGrid>
            <ViewField label="Brand name" value={value.brandName} as="heading" />
            <ViewField label="Website URL" value={value.siteUrl} as="mono" />
          </ViewGrid>
          <ViewField label="Tagline" value={value.tagline} />
          <ViewDivider title="Default SEO" />
          <ViewField label="Default SEO title" value={value.seo.title} />
          <ViewField label="Default SEO description" value={value.seo.description} as="body" />
          {value.logos && (
            <>
              <ViewDivider title="Brand logos" />
              <ViewImage label="Logo (gold / light backgrounds)" value={value.logos.gold} />
              <ViewImage label="Logo (green / dark backgrounds)" value={value.logos.green} />
            </>
          )}
        </>
      )}

      {activeId === "contact" && (
        <>
          <ViewStatusPill
            label="Contact details verified"
            checked={value.contactVerified}
            onLabel="Verified"
            offLabel="Pending verification"
          />
          <ViewGrid>
            <ViewField label="Phone" value={value.phone} />
            <ViewField label="Email" value={value.email} />
            <ViewField label="Header call label" value={value.headerCallLabel} />
            <ViewField label="Region label" value={value.regionLabel} />
            <ViewField label="Business hours" value={value.businessHours} />
          </ViewGrid>
          <ViewField label="Address" value={value.address} as="body" />
        </>
      )}

      {activeId === "whatsapp" && (
        <ViewGrid>
          <ViewField label="WhatsApp number" value={value.whatsappNumber} empty="Uses main phone number" />
          <ViewField label="Pre-filled message" value={value.whatsappMessage} as="body" />
        </ViewGrid>
      )}

      {activeId === "social" && (
        <ViewItemSwitcher
          itemLabel="Profile"
          items={value.socialLinks}
          itemTitle={(item) => PLATFORM_LABELS[item.platform]}
          renderItem={(item) => (
            <>
              <ViewGrid>
                <ViewField label="Accessible label" value={item.label} />
                <ViewField label="Profile URL" value={item.href} as="mono" />
              </ViewGrid>
              <ViewStatusPill
                label="Verification status"
                checked={item.verified}
                onLabel="Verified"
                offLabel="Unverified"
              />
            </>
          )}
        />
      )}

      {activeId === "header-footer" && (
        <>
          <ViewLinkPill label="Header button" action={value.headerAction} />
          <ViewDivider title="Footer copy & headings" />
          <ViewField label="Footer description" value={value.footer.description} as="body" />
          <ViewGrid>
            <ViewField label="Quick links heading" value={value.footer.navigationHeading} />
            <ViewField label="Developments heading" value={value.footer.developmentsHeading} />
            <ViewField label="Contact heading" value={value.footer.contactHeading} />
            <ViewField label="Copyright name" value={value.footer.copyrightName} />
          </ViewGrid>
          <ViewDivider title="Footer quick links" />
          <ViewItemSwitcher
            itemLabel="Link"
            items={value.footer.quickLinks}
            itemTitle={(item) => item.label}
            renderItem={(item) => <ViewLinkPill label="Quick link" action={item} />}
          />
          <ViewDivider title="Footer development links" />
          <ViewItemSwitcher
            itemLabel="Link"
            items={value.footer.developmentLinks}
            itemTitle={(item) => item.label}
            renderItem={(item) => <ViewLinkPill label="Development link" action={item} />}
          />
        </>
      )}

      {activeId === "contact-page" && value.contactPage && (
        <>
          <ViewField label="Banner heading" value={value.contactPage.banner.heading} as="heading" />
          <ViewField label="Banner lead" value={value.contactPage.banner.lead} as="body" />
          <ViewDivider title="Section introduction" />
          <ViewGrid>
            <ViewField label="Eyebrow" value={value.contactPage.eyebrow} />
            <ViewField label="Heading" value={value.contactPage.heading} as="heading" />
          </ViewGrid>
          <ViewField label="Lead" value={value.contactPage.lead} as="body" />
          <ViewDivider title="Enquiry form headings" />
          <ViewField label="Form heading" value={value.contactPage.formHeading} as="heading" />
          <ViewField label="Form lead" value={value.contactPage.formLead} as="body" />
          <ViewField label="Unavailable message" value={value.contactPage.unavailableMessage} as="body" />
          <ViewDivider title="SEO metadata" />
          <ViewField label="SEO title" value={value.contactPage.seo.title} />
          <ViewField label="SEO description" value={value.contactPage.seo.description} as="body" />
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as SettingsSectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      view={viewContent}
    >
      {activeId === "company" && (
        <>
          <FieldGrid>
            <TextField label="Brand name" value={value.brandName} onChange={(v) => update((d) => void (d.brandName = v))} required />
            <TextField label="Website URL" type="url" value={value.siteUrl} onChange={(v) => update((d) => void (d.siteUrl = v))} required hint="Canonical https:// address used for SEO." />
          </FieldGrid>
          <TextField label="Tagline" value={value.tagline} onChange={(v) => update((d) => void (d.tagline = v))} required />
          <CanvasDivider title="Default SEO" />
          <TextField label="Default SEO title" value={value.seo.title} onChange={(v) => update((d) => void (d.seo.title = v))} required />
          <TextAreaField label="Default SEO description" value={value.seo.description} onChange={(v) => update((d) => void (d.seo.description = v))} rows={3} required />
          {value.logos && (
            <>
              <CanvasDivider title="Brand logos" />
              <FlatImageField
                label="Logo (gold / dark backgrounds)"
                folder="brand"
                value={value.logos.gold}
                onChange={(img) => update((d) => { if (d.logos) d.logos.gold = img; })}
              />
              <FlatImageField
                label="Logo (green / light backgrounds)"
                folder="brand"
                value={value.logos.green}
                onChange={(img) => update((d) => { if (d.logos) d.logos.green = img; })}
              />
            </>
          )}
        </>
      )}

      {activeId === "contact" && (
        <>
          <FlatToggleField
            label="Contact details verified"
            description="Until verified, phone and email render as plain text and WhatsApp buttons stay hidden."
            checked={value.contactVerified}
            onChange={(v) => update((d) => void (d.contactVerified = v))}
          />
          <FieldGrid>
            <TextField label="Phone" type="tel" value={value.phone} onChange={(v) => update((d) => void (d.phone = v))} required />
            <TextField label="Email" type="email" value={value.email} onChange={(v) => update((d) => void (d.email = v))} required />
            <TextField label="Header call label" value={value.headerCallLabel} onChange={(v) => update((d) => void (d.headerCallLabel = v))} required />
            <TextField label="Region label" value={value.regionLabel} onChange={(v) => update((d) => void (d.regionLabel = v))} />
            <TextField label="Business hours" value={value.businessHours} onChange={(v) => update((d) => void (d.businessHours = v))} required />
          </FieldGrid>
          <TextAreaField label="Address" value={value.address} onChange={(v) => update((d) => void (d.address = v))} rows={2} required />
        </>
      )}

      {activeId === "whatsapp" && (
        <FieldGrid>
          <TextField
            label="WhatsApp number"
            type="tel"
            value={value.whatsappNumber}
            onChange={(v) => update((d) => void (d.whatsappNumber = v))}
            hint="With country code, e.g. +91 98765 43210. Leave empty to use the phone number."
          />
          <TextField
            label="Pre-filled message"
            value={value.whatsappMessage}
            onChange={(v) => update((d) => void (d.whatsappMessage = v))}
            hint="Use {project} for the project name."
            placeholder="Hi, I would like to enquire about {project}."
          />
        </FieldGrid>
      )}

      {activeId === "social" && (
        <TabbedRepeatableEditor
          itemLabel="Profile"
          items={value.socialLinks}
          onChange={(items) => update((d) => void (d.socialLinks = items))}
          createItem={() => ({ platform: "facebook" as const, label: "", verified: false })}
          maxItems={4}
          minItems={value.socialLinks.length}
          itemTitle={(item) => PLATFORM_LABELS[item.platform]}
          renderItem={(item, set) => (
            <>
              <FieldGrid>
                <TextField label="Accessible label" value={item.label} onChange={(label) => set({ ...item, label })} required />
                <TextField label="Profile URL" type="url" value={item.href} onChange={(href) => set({ ...item, href })} placeholder="https://" />
              </FieldGrid>
              <FlatToggleField label="Verified" checked={item.verified} onChange={(verified) => set({ ...item, verified })} />
            </>
          )}
        />
      )}

      {activeId === "header-footer" && (
        <>
          <FieldGrid>
            <TextField
              label="Header button text"
              value={value.headerAction.label}
              onChange={(label) => update((d) => void (d.headerAction = { ...d.headerAction, label }))}
              required
            />
            <TextField
              label="Header button link"
              value={value.headerAction.href}
              onChange={(href) => update((d) => void (d.headerAction = { ...d.headerAction, href }))}
              required
              hint="/path or https://"
            />
          </FieldGrid>
          <CanvasDivider title="Footer copy & headings" />
          <TextAreaField label="Footer description" value={value.footer.description} onChange={(v) => update((d) => void (d.footer.description = v))} rows={3} required />
          <FieldGrid>
            <TextField label="Quick links heading" value={value.footer.navigationHeading} onChange={(v) => update((d) => void (d.footer.navigationHeading = v))} required />
            <TextField label="Developments heading" value={value.footer.developmentsHeading} onChange={(v) => update((d) => void (d.footer.developmentsHeading = v))} required />
            <TextField label="Contact heading" value={value.footer.contactHeading} onChange={(v) => update((d) => void (d.footer.contactHeading = v))} required />
            <TextField label="Copyright name" value={value.footer.copyrightName} onChange={(v) => update((d) => void (d.footer.copyrightName = v))} required />
          </FieldGrid>
          <CanvasDivider title="Footer quick links" />
          <TabbedRepeatableEditor
            itemLabel="Link"
            addLabel="Add Link"
            items={value.footer.quickLinks}
            maxItems={12}
            onChange={(items) => update((d) => void (d.footer.quickLinks = items))}
            itemTitle={(item) => item.label}
            createItem={() => ({ label: "", href: "/" })}
            renderItem={(item, set) => (
              <FieldGrid>
                <TextField label="Label" value={item.label} onChange={(label) => set({ ...item, label })} required />
                <TextField label="URL" value={item.href} onChange={(href) => set({ ...item, href })} required />
              </FieldGrid>
            )}
          />
          <CanvasDivider title="Footer development links" />
          <TabbedRepeatableEditor
            itemLabel="Link"
            addLabel="Add Link"
            items={value.footer.developmentLinks}
            maxItems={12}
            onChange={(items) => update((d) => void (d.footer.developmentLinks = items))}
            itemTitle={(item) => item.label}
            createItem={() => ({ label: "", href: "/services" })}
            renderItem={(item, set) => (
              <FieldGrid>
                <TextField label="Label" value={item.label} onChange={(label) => set({ ...item, label })} required />
                <TextField label="URL" value={item.href} onChange={(href) => set({ ...item, href })} required />
              </FieldGrid>
            )}
          />
        </>
      )}

      {activeId === "contact-page" && value.contactPage && (
        <>
          <TextField
            label="Banner heading"
            value={value.contactPage.banner.heading}
            onChange={(v) => update((d) => void (d.contactPage!.banner.heading = v))}
            required
          />
          <TextAreaField
            label="Banner lead"
            value={value.contactPage.banner.lead}
            onChange={(v) => update((d) => void (d.contactPage!.banner.lead = v))}
            rows={2}
            required
          />
          <CanvasDivider title="Section introduction" />
          <FieldGrid>
            <TextField
              label="Eyebrow"
              value={value.contactPage.eyebrow}
              onChange={(v) => update((d) => void (d.contactPage!.eyebrow = v))}
              required
            />
            <TextField
              label="Heading"
              value={value.contactPage.heading}
              onChange={(v) => update((d) => void (d.contactPage!.heading = v))}
              required
            />
          </FieldGrid>
          <TextAreaField
            label="Lead"
            value={value.contactPage.lead}
            onChange={(v) => update((d) => void (d.contactPage!.lead = v))}
            rows={2}
            required
          />
          <CanvasDivider title="Enquiry form headings" />
          <TextField
            label="Form heading"
            value={value.contactPage.formHeading}
            onChange={(v) => update((d) => void (d.contactPage!.formHeading = v))}
            required
          />
          <TextAreaField
            label="Form lead"
            value={value.contactPage.formLead}
            onChange={(v) => update((d) => void (d.contactPage!.formLead = v))}
            rows={2}
            required
          />
          <TextAreaField
            label="Unavailable message"
            value={value.contactPage.unavailableMessage}
            onChange={(v) => update((d) => void (d.contactPage!.unavailableMessage = v))}
            rows={2}
            required
          />
          <CanvasDivider title="SEO metadata" />
          <TextField
            label="SEO title"
            value={value.contactPage.seo.title}
            onChange={(v) => update((d) => void (d.contactPage!.seo.title = v))}
            required
          />
          <TextAreaField
            label="SEO description"
            value={value.contactPage.seo.description}
            onChange={(v) => update((d) => void (d.contactPage!.seo.description = v))}
            rows={2}
            required
          />
        </>
      )}
    </SectionEditorShell>
  );
}
