import type { Metadata } from "next";
import { saveHeaderFooterAction } from "@/app/admin/actions";
import { requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { HeaderFooterEditor } from "@/features/admin/header-footer-editor";
import type { HeaderFooterInput } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Header & Footer" };

export default async function AdminHeaderFooterPage() {
  await requireAdmin();
  const { settings } = await getEditableContent();
  const initial: HeaderFooterInput = {
    logos: settings.logos,
    navigation: settings.navigation,
    headerCallLabel: settings.headerCallLabel,
    headerAction: settings.headerAction,
    footer: {
      description: settings.footer.description,
      navigationHeading: settings.footer.navigationHeading,
      quickLinks: settings.footer.quickLinks,
      developmentsHeading: settings.footer.developmentsHeading,
      developmentLinks: settings.footer.developmentLinks,
      contactHeading: settings.footer.contactHeading,
      copyrightName: settings.footer.copyrightName,
    },
  };

  return (
    <div className="flex flex-1 flex-col">
      <AdminPageIntro
        eyebrow="Global"
        title="Header & Footer"
        description="Brand logos, top navigation items, header CTA button, footer copy, link columns, and copyright."
      />
      <HeaderFooterEditor initial={initial} save={saveHeaderFooterAction} />
    </div>
  );
}
