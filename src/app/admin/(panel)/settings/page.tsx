import type { Metadata } from "next";
import { saveSettingsAction, updateAdminCredentialsAction } from "@/app/admin/actions";
import { getActiveAdminCredentialsInfo, requireAdmin } from "@/lib/admin/auth";
import { getEditableContent } from "@/lib/data/admin-content";
import { AdminPageIntro } from "@/components/admin/admin-page-intro";
import { SettingsEditor } from "@/features/admin/settings-editor";
import type { SettingsInput } from "@/types/admin";

/** Auth-gated, request-time admin route: navigations intentionally block on the server. */
export const instant = false;

export const metadata: Metadata = { title: "Settings & Contact" };

export default async function AdminSettingsPage() {
  await requireAdmin();
  const [{ settings, publicPages }, credentialsInfo] = await Promise.all([
    getEditableContent(),
    getActiveAdminCredentialsInfo(),
  ]);
  const contact = publicPages.contact;
  const initial: SettingsInput = {
    brandName: settings.brandName,
    logos: settings.logos,
    tagline: settings.tagline,
    siteUrl: settings.siteUrl,
    email: settings.email,
    phone: settings.phone,
    contactVerified: settings.contactVerified ?? false,
    regionLabel: settings.regionLabel,
    address: settings.address,
    businessHours: settings.businessHours,
    whatsappNumber: settings.whatsappNumber,
    whatsappMessage: settings.whatsappMessage,
    headerCallLabel: settings.headerCallLabel,
    headerAction: settings.headerAction,
    socialLinks: settings.socialLinks,
    seo: settings.seo,
    footer: {
      description: settings.footer.description,
      navigationHeading: settings.footer.navigationHeading,
      quickLinks: settings.footer.quickLinks,
      developmentsHeading: settings.footer.developmentsHeading,
      developmentLinks: settings.footer.developmentLinks,
      contactHeading: settings.footer.contactHeading,
      copyrightName: settings.footer.copyrightName,
    },
    contactPage: {
      seo: contact.seo,
      banner: {
        heading: contact.banner.heading,
        lead: contact.banner.lead,
      },
      eyebrow: contact.eyebrow,
      heading: contact.heading,
      lead: contact.lead,
      formHeading: contact.formHeading,
      formLead: contact.formLead,
      unavailableMessage: contact.unavailableMessage,
    },
  };

  return (
    <div className="flex flex-1 flex-col">
      <AdminPageIntro
        eyebrow="Global"
        title="Settings & Contact"
        description="Company info, contact details, WhatsApp, social links, Contact page, and admin account security."
      />
      <SettingsEditor
        initial={initial}
        save={saveSettingsAction}
        credentialsInfo={credentialsInfo}
        updateCredentials={updateAdminCredentialsAction}
      />
    </div>
  );
}
