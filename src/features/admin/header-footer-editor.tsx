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
import type { HeaderFooterInput } from "@/types/admin";

type HeaderFooterSectionId = "logos" | "navbar" | "header-cta" | "footer-copy" | "footer-links";

export function HeaderFooterEditor({
  initial,
  save,
}: {
  initial: HeaderFooterInput;
  save: SaveAction<HeaderFooterInput>;
}) {
  const { value, update, dirty, pending, status, submit, reset, clearStatus } = useEditor(initial, save);
  const [activeId, setActiveId] = useState<HeaderFooterSectionId>("logos");

  const sections: readonly EditorSectionMeta[] = [
    {
      id: "logos",
      label: "Brand Logos",
      description: "Logo assets for dark (gold artwork) and light (green artwork) backgrounds.",
    },
    {
      id: "navbar",
      label: "Navbar Items",
      description: "Top navigation labels, links, and dropdown submenu items.",
      count: value.navigation.length,
    },
    {
      id: "header-cta",
      label: "Header CTA",
      description: "Call label and primary action button shown in the site header.",
    },
    {
      id: "footer-copy",
      label: "Footer Copy & Headings",
      description: "Footer description, column headings, and copyright text.",
    },
    {
      id: "footer-links",
      label: "Footer Link Columns",
      description: "Quick links and developments links shown in the footer.",
      count: value.footer.quickLinks.length + value.footer.developmentLinks.length,
    },
  ];

  const viewContent = (
    <>
      {activeId === "logos" && (
        <>
          <ViewImage label="Logo (gold / dark backgrounds)" value={value.logos.gold} />
          <ViewDivider />
          <ViewImage label="Logo (green / light backgrounds)" value={value.logos.green} />
        </>
      )}

      {activeId === "navbar" && (
        <ViewItemSwitcher
          itemLabel="Nav Item"
          items={value.navigation}
          itemTitle={(item) => item.label}
          renderItem={(item) => (
            <>
              <ViewGrid>
                <ViewField label="Label" value={item.label} as="heading" />
                <ViewField
                  label="Link URL"
                  value={item.href}
                  as="mono"
                  empty={item.children?.length ? "Dropdown trigger (no direct link)" : "No link set"}
                />
              </ViewGrid>
              {item.children && item.children.length > 0 && (
                <>
                  <ViewDivider title="Dropdown submenu items" />
                  <ViewItemSwitcher
                    itemLabel="Submenu"
                    items={item.children}
                    itemTitle={(child) => child.label}
                    renderItem={(child) => (
                      <ViewGrid>
                        <ViewField label="Label" value={child.label} />
                        <ViewField label="Link URL" value={child.href} as="mono" />
                      </ViewGrid>
                    )}
                  />
                </>
              )}
            </>
          )}
        />
      )}

      {activeId === "header-cta" && (
        <>
          <ViewField label="Header call label" value={value.headerCallLabel} />
          <ViewLinkPill label="Header CTA button" action={value.headerAction} />
        </>
      )}

      {activeId === "footer-copy" && (
        <>
          <ViewField label="Footer description" value={value.footer.description} as="body" />
          <ViewGrid>
            <ViewField label="Quick links heading" value={value.footer.navigationHeading} />
            <ViewField label="Developments heading" value={value.footer.developmentsHeading} />
            <ViewField label="Contact heading" value={value.footer.contactHeading} />
            <ViewField label="Copyright name" value={value.footer.copyrightName} />
          </ViewGrid>
        </>
      )}

      {activeId === "footer-links" && (
        <>
          <ViewDivider title="Quick links column" />
          <ViewItemSwitcher
            itemLabel="Link"
            items={value.footer.quickLinks}
            itemTitle={(item) => item.label}
            renderItem={(item) => <ViewLinkPill label="Quick link" action={item} />}
          />
          <ViewDivider title="Developments column" />
          <ViewItemSwitcher
            itemLabel="Link"
            items={value.footer.developmentLinks}
            itemTitle={(item) => item.label}
            renderItem={(item) => <ViewLinkPill label="Development link" action={item} />}
          />
        </>
      )}
    </>
  );

  return (
    <SectionEditorShell
      sections={sections}
      activeId={activeId}
      onSelect={(id) => setActiveId(id as HeaderFooterSectionId)}
      dirty={dirty}
      pending={pending}
      status={status}
      onSave={(onDone, sectionLabel) => submit(onDone, { sectionLabel })}
      onCancel={reset}
      onClearStatus={clearStatus}
      view={viewContent}
    >
      {activeId === "logos" && (
        <>
          <FlatImageField
            label="Logo (gold / dark backgrounds)"
            folder="brand"
            value={value.logos.gold}
            onChange={(img) => update((d) => void (d.logos.gold = img))}
          />
          <FlatImageField
            label="Logo (green / light backgrounds)"
            folder="brand"
            value={value.logos.green}
            onChange={(img) => update((d) => void (d.logos.green = img))}
          />
        </>
      )}

      {activeId === "navbar" && (
        <TabbedRepeatableEditor
          itemLabel="Nav Item"
          addLabel="Add Nav Item"
          items={value.navigation}
          minItems={1}
          maxItems={10}
          onChange={(items) => update((d) => void (d.navigation = items))}
          itemTitle={(item) => item.label}
          createItem={() => ({ label: "", href: "/" })}
          renderItem={(item, set) => (
            <>
              <FieldGrid>
                <TextField
                  label="Label"
                  value={item.label}
                  onChange={(label) => set({ ...item, label })}
                  required
                />
                <TextField
                  label="Link URL"
                  value={item.href}
                  onChange={(href) => set({ ...item, href: href || undefined })}
                  hint={item.children?.length ? "Optional for dropdown triggers" : "/path or https://"}
                />
              </FieldGrid>
              {item.children && item.children.length > 0 && (
                <>
                  <CanvasDivider
                    title="Dropdown submenu items"
                    description="Edit the label and destination URL for items inside this dropdown."
                  />
                  <TabbedRepeatableEditor
                    itemLabel="Submenu"
                    addLabel="Add Submenu Item"
                    items={item.children}
                    maxItems={12}
                    onChange={(children) => set({ ...item, children })}
                    itemTitle={(child) => child.label}
                    createItem={() => ({ label: "", href: "/" })}
                    renderItem={(child, setChild) => (
                      <FieldGrid>
                        <TextField
                          label="Submenu label"
                          value={child.label}
                          onChange={(label) => setChild({ ...child, label })}
                          required
                        />
                        <TextField
                          label="Submenu URL"
                          value={child.href}
                          onChange={(href) => setChild({ ...child, href })}
                          required
                          hint="/path or https://"
                        />
                      </FieldGrid>
                    )}
                  />
                </>
              )}
            </>
          )}
        />
      )}

      {activeId === "header-cta" && (
        <>
          <TextField
            label="Header call label"
            value={value.headerCallLabel}
            onChange={(v) => update((d) => void (d.headerCallLabel = v))}
            required
          />
          <CanvasDivider title="Primary header button" />
          <FieldGrid>
            <TextField
              label="Button text"
              value={value.headerAction.label}
              onChange={(label) => update((d) => void (d.headerAction = { ...d.headerAction, label }))}
              required
            />
            <TextField
              label="Button link"
              value={value.headerAction.href}
              onChange={(href) => update((d) => void (d.headerAction = { ...d.headerAction, href }))}
              required
              hint="/path or https://"
            />
          </FieldGrid>
        </>
      )}

      {activeId === "footer-copy" && (
        <>
          <TextAreaField
            label="Footer description"
            value={value.footer.description}
            onChange={(v) => update((d) => void (d.footer.description = v))}
            rows={3}
            required
          />
          <FieldGrid>
            <TextField
              label="Quick links heading"
              value={value.footer.navigationHeading}
              onChange={(v) => update((d) => void (d.footer.navigationHeading = v))}
              required
            />
            <TextField
              label="Developments heading"
              value={value.footer.developmentsHeading}
              onChange={(v) => update((d) => void (d.footer.developmentsHeading = v))}
              required
            />
            <TextField
              label="Contact heading"
              value={value.footer.contactHeading}
              onChange={(v) => update((d) => void (d.footer.contactHeading = v))}
              required
            />
            <TextField
              label="Copyright name"
              value={value.footer.copyrightName}
              onChange={(v) => update((d) => void (d.footer.copyrightName = v))}
              required
            />
          </FieldGrid>
        </>
      )}

      {activeId === "footer-links" && (
        <>
          <CanvasDivider title="Quick links column" />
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
          <CanvasDivider title="Developments column" />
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
    </SectionEditorShell>
  );
}
