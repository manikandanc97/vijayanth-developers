import type { Metadata } from "next";
import type { LucideIcon } from "lucide-react";
import { Mail, MapPin, MessageCircle, Phone } from "lucide-react";
import { PageShell } from "@/components/layout/page-shell";
import { JsonLd } from "@/components/shared/json-ld";
import { PageBanner } from "@/components/shared/page-banner";
import { PageIntro } from "@/components/shared/page-intro";
import { ContactEnquiryForm } from "@/features/contact/contact-enquiry-form";
import { getContactPageContent, getProjects, getServices, getSiteSettings } from "@/lib/data/content";
import { revealIndex } from "@/lib/motion";
import { buildPageMetadata } from "@/lib/seo/metadata";
import { buildBreadcrumbJsonLd } from "@/lib/seo/structured-data";

const PATH = "/contact";

export async function generateMetadata(): Promise<Metadata> {
  const [content, settings] = await Promise.all([getContactPageContent(), getSiteSettings()]);
  return buildPageMetadata({ seo: content.seo, path: PATH, siteName: settings.brandName });
}

function ContactChannel({
  icon: Icon,
  label,
  value,
  index,
}: {
  icon: LucideIcon;
  label: string;
  value: string;
  index: number;
}) {
  return (
    <div
      data-reveal="subtle"
      style={revealIndex(index)}
      className="flex items-start gap-3 rounded-card border border-border p-4"
    >
      <Icon aria-hidden className="mt-0.5 size-5 text-electric" />
      <div>
        <p className="font-medium text-primary">{label}</p>
        <p className="type-small text-muted-foreground">{value}</p>
      </div>
    </div>
  );
}

export default async function ContactPage() {
  const [settings, content, services, projects] = await Promise.all([
    getSiteSettings(),
    getContactPageContent(),
    getServices(),
    getProjects(),
  ]);
  const verified = Boolean(settings.contactVerified);
  const { channels } = content;

  return (
    <>
      <JsonLd data={buildBreadcrumbJsonLd(settings.siteUrl, content.banner.breadcrumbs, PATH)} />
      {/* No contact CTA on the contact page itself. */}
      <PageShell settings={settings}>
        <PageBanner content={content.banner} />
        <section className="py-section">
          <div className="page-container grid gap-12 lg:grid-cols-[0.38fr_0.62fr] lg:gap-16">
            <PageIntro eyebrow={content.eyebrow} heading={content.heading} lead={content.lead}>
              <div className="mt-9 grid gap-3">
                <ContactChannel index={0} icon={MapPin} label={channels.regionLabel} value={settings.regionLabel ?? settings.address} />
                <ContactChannel index={1} icon={Phone} label={channels.phoneLabel} value={verified ? settings.phone : channels.phonePending} />
                <ContactChannel index={2} icon={Mail} label={channels.emailLabel} value={verified ? settings.email : channels.emailPending} />
                <ContactChannel index={3} icon={MessageCircle} label={channels.whatsappLabel} value={channels.whatsappPending} />
              </div>
            </PageIntro>
            <div data-reveal="right" className="rounded-card border border-border bg-surface-raised p-6 sm:p-9">
              <h2 className="type-h2 text-primary">{content.formHeading}</h2>
              <p className="mt-3 text-muted-foreground">{content.formLead}</p>
              <div className="mt-8">
                <ContactEnquiryForm
                  services={services}
                  projects={projects}
                  labels={content.form}
                  unavailableMessage={content.unavailableMessage}
                  whatsappNumber={settings.whatsappNumber}
                  whatsappMessage={settings.whatsappMessage}
                />
              </div>
            </div>
          </div>
        </section>
      </PageShell>
    </>
  );
}
